// Create a goal, or edit one (when route.params.goalId is given).

import React, { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { supabase } from '../../lib/supabase';
import { useApp } from '../../context/AppContext';
import { FOCUS_AREAS } from '../../lib/options';
import { Button, Chips, Field, Screen, showError } from '../../components/ui';

export default function GoalEditorScreen({ navigation, route }) {
  const goalId = route.params?.goalId;
  const { child } = useApp();
  const [title, setTitle] = useState('');
  const [focusArea, setFocusArea] = useState(FOCUS_AREAS[0]);
  const [outcome, setOutcome] = useState('');
  const [supportText, setSupportText] = useState(''); // one idea per line
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    navigation.setOptions({ title: goalId ? 'Edit goal' : 'New goal' });
    if (goalId) {
      supabase
        .from('goals')
        .select('*')
        .eq('id', goalId)
        .single()
        .then(({ data, error }) => {
          if (error) return showError(error);
          setTitle(data.title);
          setFocusArea(data.focus_area);
          setOutcome(data.outcome || '');
          setSupportText(data.support_steps.join('\n'));
        });
    }
  }, [goalId]);

  async function save() {
    if (!title.trim()) return Alert.alert('Please give the goal a name');

    const fields = {
      title: title.trim(),
      focus_area: focusArea,
      outcome: outcome.trim() || null,
      // Each non-empty line becomes one item in the list.
      support_steps: supportText
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line !== ''),
    };

    setBusy(true);
    const { error } = goalId
      ? await supabase.from('goals').update(fields).eq('id', goalId)
      : await supabase.from('goals').insert({ ...fields, child_id: child.id });
    setBusy(false);
    if (error) return showError(error);
    navigation.goBack();
  }

  return (
    <Screen>
      <Field label="Goal" value={title} onChangeText={setTitle} placeholder="e.g. Ask for a break" />
      <Chips label="Area" options={FOCUS_AREAS} selected={focusArea} onChange={setFocusArea} />
      <Field
        label="What would success look like? (optional)"
        value={outcome}
        onChangeText={setOutcome}
        multiline
      />
      <Field
        label="What will you try? One idea per line."
        value={supportText}
        onChangeText={setSupportText}
        multiline
        placeholder={'Keep the break card on the fridge\nPractise when calm'}
      />
      <Button title="Save goal" onPress={save} busy={busy} />
    </Screen>
  );
}
