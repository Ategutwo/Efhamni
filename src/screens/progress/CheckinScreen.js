// Today's check-in: how the day felt and what helped. One per child per day.

import React, { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { supabase } from '../../lib/supabase';
import { useApp } from '../../context/AppContext';
import { formatDate, todayString } from '../../lib/dates';
import { FEELINGS, HELPED } from '../../lib/options';
import { Button, Chips, Field, Heading, Screen, Small, showError } from '../../components/ui';

export default function CheckinScreen({ navigation }) {
  const { child } = useApp();
  const [feeling, setFeeling] = useState(null);
  const [helped, setHelped] = useState([]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  // If there is already a check-in for today, show it so it can be changed.
  useEffect(() => {
    supabase
      .from('checkins')
      .select('*')
      .eq('child_id', child.id)
      .eq('checkin_date', todayString())
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setFeeling(data.feeling);
          setHelped(data.helped);
          setNote(data.note || '');
        }
      });
  }, [child.id]);

  async function save() {
    if (!feeling) return Alert.alert('How did today feel?', 'Please choose one.');

    setBusy(true);
    // upsert = insert, or update the row that already exists for this child and day.
    const { error } = await supabase.from('checkins').upsert(
      {
        child_id: child.id,
        checkin_date: todayString(),
        feeling,
        helped,
        note: note.trim() || null,
      },
      { onConflict: 'child_id,checkin_date' }
    );
    setBusy(false);
    if (error) return showError(error);
    navigation.goBack();
  }

  return (
    <Screen>
      <Heading>How was today for {child.name}?</Heading>
      <Small>{formatDate(new Date())}</Small>

      <Chips options={FEELINGS} selected={feeling} onChange={setFeeling} />
      <Chips label="What helped?" options={HELPED} selected={helped} onChange={setHelped} multiple />
      <Field label="Anything else? (optional)" value={note} onChangeText={setNote} multiline />

      <Button title="Save check-in" onPress={save} busy={busy} />
    </Screen>
  );
}
