// Create a new routine, or edit one (when route.params.routineId is given).

import React, { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { useApp } from '../../context/AppContext';
import { SHORT_DAY_NAMES, cleanTime } from '../../lib/dates';
import { STEP_EMOJIS } from '../../lib/options';
import { Button, Card, Chips, Field, Heading, Screen, Small, showError } from '../../components/ui';
import { colors, spacing } from '../../theme';

const DAY_OPTIONS = SHORT_DAY_NAMES.map((name, index) => ({ value: index, label: name }));

// Each step needs a key so React can tell the rows apart.
function newStep() {
  return { key: String(Math.random()), title: '', emoji: '⭐', instruction: '' };
}

export default function RoutineEditorScreen({ navigation, route }) {
  const routineId = route.params?.routineId; // undefined when creating a new routine
  const { child } = useApp();

  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('');
  const [days, setDays] = useState([0, 1, 2, 3, 4, 5, 6]);
  const [steps, setSteps] = useState([newStep()]);
  const [pickerOpenFor, setPickerOpenFor] = useState(null); // which step's emoji picker is open
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    navigation.setOptions({ title: routineId ? 'Edit routine' : 'New routine' });
    if (routineId) loadRoutine();
  }, [routineId]);

  async function loadRoutine() {
    const { data, error } = await supabase.from('routines').select('*, routine_steps(*)').eq('id', routineId).single();
    if (error) return showError(error);
    setTitle(data.title);
    setStartTime(data.start_time || '');
    setDays(data.days);
    const sorted = data.routine_steps.sort((a, b) => a.position - b.position);
    setSteps(sorted.map((step) => ({ key: step.id, title: step.title, emoji: step.emoji, instruction: step.instruction || '' })));
  }

  // Change one field of one step.
  function updateStep(index, field, value) {
    setSteps(steps.map((step, i) => (i === index ? { ...step, [field]: value } : step)));
  }

  function removeStep(index) {
    setSteps(steps.filter((_, i) => i !== index));
  }

  // Swap a step with the one above (-1) or below (+1).
  function moveStep(index, direction) {
    const target = index + direction;
    if (target < 0 || target >= steps.length) return;
    const copy = [...steps];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setSteps(copy);
  }

  async function save() {
    const filledSteps = steps.filter((step) => step.title.trim() !== '');
    const time = startTime.trim() === '' ? null : cleanTime(startTime);

    if (!title.trim()) return Alert.alert('Please give the routine a name');
    if (startTime.trim() !== '' && !time) return Alert.alert('Please write the time like 07:30');
    if (days.length === 0) return Alert.alert('Please choose at least one day');
    if (filledSteps.length === 0) return Alert.alert('Please add at least one step');

    setBusy(true);
    const routineFields = { title: title.trim(), start_time: time, days };
    let id = routineId;

    // 1. Save the routine itself.
    if (id) {
      const { error } = await supabase.from('routines').update(routineFields).eq('id', id);
      if (error) return failed(error);
    } else {
      const { data, error } = await supabase
        .from('routines')
        .insert({ ...routineFields, child_id: child.id })
        .select('id')
        .single();
      if (error) return failed(error);
      id = data.id;
    }

    // 2. Save the steps. The simplest way: delete the old list and insert the new one.
    const deleteResult = await supabase.from('routine_steps').delete().eq('routine_id', id);
    if (deleteResult.error) return failed(deleteResult.error);

    const rows = filledSteps.map((step, index) => ({
      routine_id: id,
      position: index,
      title: step.title.trim(),
      emoji: step.emoji,
      instruction: step.instruction.trim() || null,
    }));
    const insertResult = await supabase.from('routine_steps').insert(rows);
    if (insertResult.error) return failed(insertResult.error);

    navigation.goBack();
  }

  function failed(error) {
    setBusy(false);
    showError(error);
  }

  return (
    <Screen>
      <Field label="Routine name" value={title} onChangeText={setTitle} placeholder="e.g. Morning routine" />
      <Field
        label="Start time (optional)"
        value={startTime}
        onChangeText={setStartTime}
        placeholder="07:30"
        keyboardType="numbers-and-punctuation"
        maxLength={5}
      />
      <Chips label="Which days?" options={DAY_OPTIONS} selected={days} onChange={setDays} multiple />

      <Heading>Steps</Heading>
      <Small>Tap the picture to change it. Keep each step short.</Small>

      {steps.map((step, index) => (
        <Card key={step.key} style={styles.step}>
          <View style={styles.row}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Change picture"
              onPress={() => setPickerOpenFor(pickerOpenFor === index ? null : index)}
              style={styles.emojiButton}
            >
              <Text style={styles.emoji}>{step.emoji}</Text>
            </Pressable>
            <View style={styles.flex}>
              <Field
                value={step.title}
                onChangeText={(text) => updateStep(index, 'title', text)}
                placeholder={`Step ${index + 1}, e.g. Brush teeth`}
              />
            </View>
          </View>

          {pickerOpenFor === index && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {STEP_EMOJIS.map((emoji) => (
                <Pressable
                  key={emoji}
                  onPress={() => {
                    updateStep(index, 'emoji', emoji);
                    setPickerOpenFor(null);
                  }}
                  style={styles.pickerItem}
                >
                  <Text style={styles.emoji}>{emoji}</Text>
                </Pressable>
              ))}
            </ScrollView>
          )}

          <Field
            value={step.instruction}
            onChangeText={(text) => updateStep(index, 'instruction', text)}
            placeholder="A short tip (optional)"
          />

          <View style={styles.stepActions}>
            <IconButton name="arrow-up" label="Move up" onPress={() => moveStep(index, -1)} />
            <IconButton name="arrow-down" label="Move down" onPress={() => moveStep(index, 1)} />
            <IconButton name="trash-outline" label="Remove step" onPress={() => removeStep(index)} />
          </View>
        </Card>
      ))}

      <Button title="+ Add a step" variant="secondary" onPress={() => setSteps([...steps, newStep()])} />
      <Button title="Save routine" onPress={save} busy={busy} />
    </Screen>
  );
}

function IconButton({ name, label, onPress }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.iconButton}>
      <Ionicons name={name} size={20} color={colors.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  step: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
  emojiButton: { padding: spacing.xs, borderRadius: 12, backgroundColor: colors.muted },
  emoji: { fontSize: 30 },
  pickerItem: { padding: spacing.xs },
  stepActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm },
  iconButton: { padding: spacing.sm, borderRadius: 999, backgroundColor: colors.muted },
});
