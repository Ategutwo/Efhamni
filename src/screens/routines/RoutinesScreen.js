// All routines for the selected child.

import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../../lib/supabase';
import { useApp } from '../../context/AppContext';
import { describeDays } from '../../lib/dates';
import { Button, Card, ChildSwitcher, EmptyState, Heading, Screen, Small, showError } from '../../components/ui';
import { cardColors, spacing } from '../../theme';

export default function RoutinesScreen({ navigation }) {
  const { child } = useApp();
  const [routines, setRoutines] = useState(null);

  useFocusEffect(
    useCallback(() => {
      loadRoutines();
    }, [child.id])
  );

  async function loadRoutines() {
    const { data, error } = await supabase
      .from('routines')
      .select('*, routine_steps(emoji, position)')
      .eq('child_id', child.id)
      .order('start_time');
    if (error) return showError(error);
    setRoutines(data);
  }

  // The picture of a routine's first step, to show on its card.
  function firstEmoji(routine) {
    const sorted = [...routine.routine_steps].sort((a, b) => a.position - b.position);
    return sorted[0]?.emoji || '⭐';
  }

  return (
    <Screen>
      <ChildSwitcher />

      <View style={styles.row}>
        <Button title="+ New routine" style={styles.flex} onPress={() => navigation.navigate('RoutineEditor')} />
        <Button title="This week" variant="secondary" style={styles.flex} onPress={() => navigation.navigate('WeekPlan')} />
      </View>

      {routines !== null && routines.length === 0 && (
        <EmptyState
          emoji="🗓️"
          title={`No routines for ${child.name} yet`}
          text="A routine is a few small steps in the same order, like getting ready in the morning."
        />
      )}

      {routines?.map((routine, index) => (
        <Card
          key={routine.id}
          color={cardColors[index % cardColors.length]}
          onPress={() => navigation.navigate('RoutineDetail', { routineId: routine.id })}
        >
          <View style={styles.row}>
            <Text style={styles.emoji}>{firstEmoji(routine)}</Text>
            <View style={styles.flex}>
              <Heading>{routine.title}</Heading>
              <Small>
                {routine.start_time || 'Any time'} · {describeDays(routine.days)}
              </Small>
              <Small>{routine.routine_steps.length} steps</Small>
            </View>
          </View>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1 },
  emoji: { fontSize: 40 },
});
