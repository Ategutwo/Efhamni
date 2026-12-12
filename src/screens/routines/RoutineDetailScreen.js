// One routine and its steps.

import React, { useCallback, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../../lib/supabase';
import { describeDays } from '../../lib/dates';
import { Body, Button, Card, Loading, Screen, Small, Title, showError } from '../../components/ui';
import { colors, spacing } from '../../theme';

export default function RoutineDetailScreen({ navigation, route }) {
  const { routineId } = route.params;
  const [routine, setRoutine] = useState(null);

  useFocusEffect(
    useCallback(() => {
      loadRoutine();
    }, [routineId])
  );

  async function loadRoutine() {
    const { data, error } = await supabase
      .from('routines')
      .select('*, routine_steps(*)')
      .eq('id', routineId)
      .single();
    if (error) return showError(error);
    data.routine_steps.sort((a, b) => a.position - b.position);
    setRoutine(data);
  }

  function confirmDelete() {
    Alert.alert('Delete this routine?', 'Its steps and history will be deleted too.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: deleteRoutine },
    ]);
  }

  async function deleteRoutine() {
    // The steps and runs are deleted with it ("on delete cascade" in the database).
    const { error } = await supabase.from('routines').delete().eq('id', routineId);
    if (error) return showError(error);
    navigation.goBack();
  }

  if (!routine) return <Loading />;

  return (
    <Screen>
      <View>
        <Title>{routine.title}</Title>
        <Small>
          {routine.start_time || 'Any time'} · {describeDays(routine.days)}
        </Small>
      </View>

      <Button
        title="Start with Now & next"
        onPress={() => navigation.navigate('NowAndNext', { routineId })}
        disabled={routine.routine_steps.length === 0}
      />

      {routine.routine_steps.map((step, index) => (
        <Card key={step.id}>
          <View style={styles.row}>
            <Text style={styles.number}>{index + 1}</Text>
            <Text style={styles.emoji}>{step.emoji}</Text>
            <View style={styles.flex}>
              <Body style={styles.bold}>{step.title}</Body>
              {step.instruction ? <Small>{step.instruction}</Small> : null}
            </View>
          </View>
        </Card>
      ))}

      <Button title="Edit routine" variant="secondary" onPress={() => navigation.navigate('RoutineEditor', { routineId })} />
      <Button title="Delete routine" variant="danger" onPress={confirmDelete} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1 },
  number: { width: 20, color: colors.textSecondary, fontWeight: '700' },
  emoji: { fontSize: 32 },
  bold: { fontWeight: '700' },
});
