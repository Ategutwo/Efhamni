// Shown once, right after creating an account: the parent's name and their first child.

import React, { useState } from 'react';
import { Alert } from 'react-native';
import { supabase } from '../../lib/supabase';
import { useApp } from '../../context/AppContext';
import { COMMUNICATION, FOCUS_AREAS, MAX_PRIORITIES } from '../../lib/options';
import { Body, Button, Chips, Field, Heading, Screen, showError } from '../../components/ui';

export default function SetupScreen() {
  const { user, profile, reloadFamily } = useApp();

  const [parentName, setParentName] = useState(profile?.full_name || user?.user_metadata?.full_name || '');
  const [childName, setChildName] = useState('');
  const [birthYear, setBirthYear] = useState('');
  const [communication, setCommunication] = useState([]);
  const [priorities, setPriorities] = useState([]);
  const [busy, setBusy] = useState(false);

  async function save() {
    if (!parentName.trim() || !childName.trim()) {
      Alert.alert('Please add both names');
      return;
    }

    setBusy(true);

    // 1. Save the parent's profile (insert, or update if it already exists).
    const profileResult = await supabase.from('profiles').upsert({ id: user.id, full_name: parentName.trim() });
    if (profileResult.error) {
      setBusy(false);
      showError(profileResult.error);
      return;
    }

    // 2. Add the first child. parent_id is filled in by the database.
    const childResult = await supabase.from('children').insert({
      name: childName.trim(),
      birth_year: birthYear ? Number(birthYear) : null,
      communication,
      priorities,
    });
    if (childResult.error) {
      setBusy(false);
      showError(childResult.error);
      return;
    }

    // 3. Reload the family. The app then shows the main tabs by itself.
    await reloadFamily();
  }

  async function signOut() {
    await supabase.auth.signOut();
  }

  return (
    <Screen>
      <Body>A few details so Efhamni can fit your family. You can change all of this later.</Body>

      <Heading>About you</Heading>
      <Field label="Your name" value={parentName} onChangeText={setParentName} />

      <Heading>About your child</Heading>
      <Field label="Child's name" value={childName} onChangeText={setChildName} />
      <Field
        label="Year of birth (optional)"
        value={birthYear}
        onChangeText={(text) => setBirthYear(text.replace(/[^0-9]/g, ''))}
        keyboardType="number-pad"
        maxLength={4}
      />
      <Chips
        label="How does your child communicate?"
        options={COMMUNICATION}
        selected={communication}
        onChange={setCommunication}
        multiple
      />
      <Chips
        label={`What matters most right now? (up to ${MAX_PRIORITIES})`}
        options={FOCUS_AREAS}
        selected={priorities}
        onChange={setPriorities}
        multiple
        max={MAX_PRIORITIES}
      />

      <Button title="Start using Efhamni" onPress={save} busy={busy} />
      <Button title="Sign out" variant="link" onPress={signOut} />
    </Screen>
  );
}
