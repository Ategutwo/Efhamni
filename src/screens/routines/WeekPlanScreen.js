// The next seven days, with the routines planned on each one.

import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../../lib/supabase';
import { useApp } from '../../context/AppContext';
import { addDays, formatDate } from '../../lib/dates';
import { Body, Card, ChildSwitcher, Heading, Screen, Small, showError } from '../../components/ui';
import { cardColors, colors, spacing } from '../../theme';

export default function WeekPlanScreen({ navigation }) {
  const { child } = useApp();
  const [routines, setRoutines] = useState([]);

  useFocusEffect(
    useCallback(() => {
      loadRoutines();
    }, [child.id])
  );

  async function loadRoutines() {
    const { data, error } = await supabase
      .from('routines')
      .select('id, title, start_time, days')
      .eq('child_id', child.id)
      .order('start_time');
    if (error) return showError(error);
    setRoutines(data);
  }

  // Today and the six days after it.
  const week = [0, 1, 2, 3, 4, 5, 6].map((offset) => addDays(offset));

  return (
    <Screen>
      <ChildSwitcher />
      {week.map((date, index) => {
        const planned = routines.filter((routine) => routine.days.includes(date.getDay()));
        return (
          <Card key={index} color={cardColors[index % cardColors.length]}>
            <Heading>{index === 0 ? `Today · ${formatDate(date)}` : formatDate(date)}</Heading>
            {planned.length === 0 ? (
              <Small>Nothing planned</Small>
            ) : (
              planned.map((routine) => (
                <View key={routine.id} style={styles.row}>
                  <Text style={styles.time}>{routine.start_time || 'Any time'}</Text>
                  <Body
                    style={styles.link}
                    onPress={() => navigation.navigate('RoutineDetail', { routineId: routine.id })}
                  >
                    {routine.title}
                  </Body>
                </View>
              ))
            )}
          </Card>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md, paddingVertical: 2 },
  time: { fontWeight: '700', color: colors.primary, minWidth: 64 },
  link: { flex: 1, color: colors.primary, textDecorationLine: 'underline' },
});
