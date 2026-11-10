// Add a child, or edit one (when route.params.childId is given).

import React, { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { supabase } from '../../lib/supabase';
import { useApp } from '../../context/AppContext';
import { COMMUNICATION, FOCUS_AREAS, MAX_PRIORITIES, SENSORY_SUPPORTS, SENSORY_TRIGGERS } from '../../lib/options';
import { Button, Chips, Field, Heading, Screen, showError } from '../../components/ui';

export default function ChildEditorScreen({ navigation, route }) {
  const childId = route.params?.childId;
  const { children, reloadFamily, selectChild } = useApp();
  const existing = children.find((c) => c.id === childId);

  const [name, setName] = useState(existing?.name || '');
  const [birthYear, setBirthYear] = useState(existing?.birth_year ? String(existing.birth_year) : '');
  const [communication, setCommunication] = useState(existing?.communication || []);
  const [triggers, setTriggers] = useState(existing?.sensory_triggers || []);
  const [supports, setSupports] = useState(existing?.sensory_supports || []);
  const [interests, setInterests] = useState(existing?.interests || '');
  const [priorities, setPriorities] = useState(existing?.priorities || []);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    navigation.setOptions({ title: childId ? existing?.name : 'Add a child' });
  }, [childId]);

  async function save() {
    if (!name.trim()) return Alert.alert("Please add the child's name");

    const fields = {
      name: name.trim(),
      birth_year: birthYear ? Number(birthYear) : null,
      communication,
      sensory_triggers: triggers,
      sensory_supports: supports,
      interests: interests.trim() || null,
      priorities,
    };

    setBusy(true);
    const { data, error } = childId
      ? await supabase.from('children').update(fields).eq('id', childId).select().single()
      : await supabase.from('children').insert(fields).select().single();
    setBusy(false);
    if (error) return showError(error);

    await reloadFamily();
    if (!childId) selectChild(data.id); // show the new child straight away
    navigation.goBack();
  }

  function confirmDelete() {
    Alert.alert(`Delete ${existing.name}?`, 'Their routines, check-ins, goals and appointments will be deleted too.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const { error } = await supabase.from('children').delete().eq('id', childId);
          if (error) return showError(error);
          selectChild(null);
          await reloadFamily();
          navigation.goBack();
        },
      },
    ]);
  }

  return (
    <Screen>
      <Field label="Name" value={name} onChangeText={setName} />
      <Field
        label="Year of birth (optional)"
        value={birthYear}
        onChangeText={(text) => setBirthYear(text.replace(/[^0-9]/g, ''))}
        keyboardType="number-pad"
        maxLength={4}
      />
      <Field label="Interests (optional)" value={interests} onChangeText={setInterests} placeholder="e.g. Trains, music" />

      <Heading>Communication</Heading>
      <Chips options={COMMUNICATION} selected={communication} onChange={setCommunication} multiple />

      <Heading>Sensory</Heading>
      <Chips label="Things that can be too much" options={SENSORY_TRIGGERS} selected={triggers} onChange={setTriggers} multiple />
      <Chips label="Things that help" options={SENSORY_SUPPORTS} selected={supports} onChange={setSupports} multiple />

      <Heading>Priorities</Heading>
      <Chips
        label={`What matters most right now? (up to ${MAX_PRIORITIES})`}
        options={FOCUS_AREAS}
        selected={priorities}
        onChange={setPriorities}
        multiple
        max={MAX_PRIORITIES}
      />

      <Button title="Save" onPress={save} busy={busy} />
      {childId && children.length > 1 && <Button title="Delete child" variant="danger" onPress={confirmDelete} />}
    </Screen>
  );
}
