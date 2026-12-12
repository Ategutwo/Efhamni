// Add an observation, or edit one (when route.params.observationId is given).

import React, { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { supabase } from '../../lib/supabase';
import { useApp } from '../../context/AppContext';
import { OBSERVATION_CATEGORIES } from '../../lib/options';
import { Button, Chips, Field, Screen, showError } from '../../components/ui';

export default function ObservationEditorScreen({ navigation, route }) {
  const observationId = route.params?.observationId;
  const { child } = useApp();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Communication');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    navigation.setOptions({ title: observationId ? 'Edit observation' : 'New observation' });
    if (observationId) {
      supabase
        .from('observations')
        .select('*')
        .eq('id', observationId)
        .single()
        .then(({ data, error }) => {
          if (error) return showError(error);
          setTitle(data.title || '');
          setCategory(data.category);
          setBody(data.body);
        });
    }
  }, [observationId]);

  async function save() {
    if (!body.trim()) return Alert.alert('Please write what you noticed');

    const fields = { title: title.trim() || null, category, body: body.trim() };
    setBusy(true);
    const { error } = observationId
      ? await supabase.from('observations').update(fields).eq('id', observationId)
      : await supabase.from('observations').insert({ ...fields, child_id: child.id });
    setBusy(false);
    if (error) return showError(error);
    navigation.goBack();
  }

  function confirmDelete() {
    Alert.alert('Delete this observation?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const { error } = await supabase.from('observations').delete().eq('id', observationId);
          if (error) return showError(error);
          navigation.goBack();
        },
      },
    ]);
  }

  return (
    <Screen>
      <Field label="Title (optional)" value={title} onChangeText={setTitle} placeholder="e.g. Used the break card" />
      <Chips label="Area" options={OBSERVATION_CATEGORIES} selected={category} onChange={setCategory} />
      <Field
        label="What happened?"
        value={body}
        onChangeText={setBody}
        multiline
        placeholder="What happened, what came before it, and what helped."
      />
      <Button title="Save" onPress={save} busy={busy} />
      {observationId && <Button title="Delete" variant="danger" onPress={confirmDelete} />}
    </Screen>
  );
}
