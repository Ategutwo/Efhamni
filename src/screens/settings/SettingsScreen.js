// The parent's name, child profiles, and sign out.

import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useApp } from '../../context/AppContext';
import { Body, Button, Card, Field, Heading, Screen, Small, showError } from '../../components/ui';
import { colors } from '../../theme';

export default function SettingsScreen({ navigation }) {
  const { user, profile, children, reloadFamily } = useApp();
  const [fullName, setFullName] = useState(profile.full_name);
  const [busy, setBusy] = useState(false);

  async function saveName() {
    setBusy(true);
    const { error } = await supabase.from('profiles').update({ full_name: fullName.trim() }).eq('id', user.id);
    setBusy(false);
    if (error) return showError(error);
    await reloadFamily();
  }

  return (
    <Screen>
      <Heading>Your profile</Heading>
      <Field label="Name" value={fullName} onChangeText={setFullName} />
      <Small>Signed in as {user.email}</Small>
      <Button
        title="Save name"
        variant="secondary"
        onPress={saveName}
        busy={busy}
        disabled={!fullName.trim() || fullName === profile.full_name}
      />

      <Heading>Family</Heading>
      <Card onPress={() => navigation.navigate('Children')}>
        <Heading>👨‍👩‍👧 Child profiles</Heading>
        <Small>{children.map((child) => child.name).join(', ')}</Small>
      </Card>

      <Card color={colors.sage}>
        <Heading>About Efhamni</Heading>
        <Body>
          Efhamni means "understand me" in Arabic. It helps families of autistic children plan the day, notice
          progress and find support.
        </Body>
      </Card>

      <Button title="Sign out" variant="danger" onPress={() => supabase.auth.signOut()} />
    </Screen>
  );
}
