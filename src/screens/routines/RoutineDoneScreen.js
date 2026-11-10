// Shown when the last step of a routine is finished.

import React, { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { supabase } from '../../lib/supabase';
import { useApp } from '../../context/AppContext';
import { Body, Button, Card, Field, Screen, Title, showError } from '../../components/ui';
import { colors, spacing } from '../../theme';

export default function RoutineDoneScreen({ navigation, route }) {
  const { runId, routineTitle, total } = route.params;
  const { child } = useApp();
  const [skipped, setSkipped] = useState(0);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase
      .from('routine_runs')
      .select('skipped_steps')
      .eq('id', runId)
      .single()
      .then(({ data }) => setSkipped(data?.skipped_steps || 0));
  }, [runId]);

  async function finish() {
    if (note.trim()) {
      setBusy(true);
      const { error } = await supabase.from('routine_runs').update({ note: note.trim() }).eq('id', runId);
      setBusy(false);
      if (error) return showError(error);
    }
    navigation.popTo('Main', { screen: 'Today' }); // go back to the tabs, on Today
  }

  return (
    <Screen>
      <Card color={colors.sage} style={styles.center}>
        <Text style={styles.emoji}>🎉</Text>
        <Title style={styles.centerText}>Well done, {child.name}!</Title>
        <Body style={styles.centerText}>{routineTitle} is finished.</Body>
        <Body style={styles.centerText}>
          {total - skipped} of {total} steps done{skipped > 0 ? `, ${skipped} skipped` : ''}.
        </Body>
      </Card>

      <Field
        label="Anything to remember about today? (optional)"
        value={note}
        onChangeText={setNote}
        multiline
        placeholder="e.g. Got dressed without help"
      />
      <Button title="Back to today" onPress={finish} busy={busy} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: spacing.sm, padding: spacing.lg },
  centerText: { textAlign: 'center' },
  emoji: { fontSize: 72 },
});
