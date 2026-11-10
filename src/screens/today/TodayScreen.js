// The home screen: today's routines, the daily check-in, the calm plan and the next appointment.

import React, { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { useApp } from '../../context/AppContext';
import { formatDate, formatTime, greeting, todayString } from '../../lib/dates';
import {
  Body,
  Button,
  Card,
  ChildSwitcher,
  Heading,
  ProgressBar,
  Screen,
  Small,
  Title,
  showError,
} from '../../components/ui';
import { colors, spacing } from '../../theme';

export default function TodayScreen({ navigation }) {
  const { profile, child } = useApp();
  const [routines, setRoutines] = useState([]);
  const [runs, setRuns] = useState([]);
  const [checkedIn, setCheckedIn] = useState(false);
  const [appointment, setAppointment] = useState(null);

  // Reload every time this screen comes into view, so it is never out of date.
  useFocusEffect(
    useCallback(() => {
      loadToday();
    }, [child.id])
  );

  async function loadToday() {
    const today = todayString();
    const weekday = new Date().getDay(); // 0 = Sunday

    // Routines planned for today, with their steps.
    const routinesResult = await supabase
      .from('routines')
      .select('id, title, start_time, routine_steps(id)')
      .eq('child_id', child.id)
      .contains('days', [weekday])
      .order('start_time');
    if (routinesResult.error) return showError(routinesResult.error);

    // How far each of them got today.
    const routineIds = routinesResult.data.map((routine) => routine.id);
    const runsResult = await supabase
      .from('routine_runs')
      .select('*')
      .eq('run_date', today)
      .in('routine_id', routineIds);

    // Has today's check-in been done?
    const checkinResult = await supabase
      .from('checkins')
      .select('id')
      .eq('child_id', child.id)
      .eq('checkin_date', today)
      .maybeSingle();

    // The next booked appointment.
    const appointmentResult = await supabase
      .from('appointments')
      .select('id, starts_at, specialists(name), services(title, mode)')
      .eq('child_id', child.id)
      .eq('status', 'booked')
      .gte('starts_at', new Date().toISOString())
      .order('starts_at')
      .limit(1)
      .maybeSingle();

    setRoutines(routinesResult.data);
    setRuns(runsResult.data || []);
    setCheckedIn(checkinResult.data !== null);
    setAppointment(appointmentResult.data);
  }

  function runFor(routine) {
    return runs.find((run) => run.routine_id === routine.id);
  }

  // The first routine today that is not finished yet.
  const current = routines.find((routine) => !runFor(routine)?.finished);
  const firstName = profile?.full_name?.split(' ')[0] || '';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Screen>
        <View style={styles.header}>
          <View style={styles.flex}>
            <Heading>
              {greeting()}, {firstName}
            </Heading>
            <Small>Here for you and {child.name}</Small>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Settings"
            onPress={() => navigation.navigate('Settings')}
            style={styles.iconButton}
          >
            <Ionicons name="settings-outline" size={24} color={colors.primary} />
          </Pressable>
        </View>

        <ChildSwitcher />

        <View>
          <Title>A little structure for today</Title>
          <Small>{formatDate(new Date())}</Small>
        </View>

        {/* The routine to do now */}
        {routines.length === 0 ? (
          <Card color={colors.sage}>
            <Heading>No routines today</Heading>
            <Body>Plan a routine for {child.name} and it will show up here on the days you choose.</Body>
            <Button title="Go to routines" variant="secondary" onPress={() => navigation.navigate('Routines')} />
          </Card>
        ) : current ? (
          <Card color={colors.sage} style={styles.hero}>
            <Heading>
              {child.name}'s {current.title.toLowerCase()}
            </Heading>
            <Body>
              {runFor(current)?.step_index || 0} of {current.routine_steps.length} steps done
            </Body>
            <ProgressBar value={runFor(current)?.step_index || 0} total={current.routine_steps.length} />
            <Button
              title={runFor(current) ? 'Continue routine' : 'Start routine'}
              onPress={() => navigation.navigate('NowAndNext', { routineId: current.id })}
            />
          </Card>
        ) : (
          <Card color={colors.sage}>
            <Heading>All done for today 🎉</Heading>
            <Body>Every routine planned for today is finished.</Body>
          </Card>
        )}

        {/* Every routine today */}
        {routines.length > 0 && (
          <View style={styles.list}>
            <Heading>Today's plan</Heading>
            {routines.map((routine) => {
              const run = runFor(routine);
              const status = run?.finished
                ? '✓ Done'
                : run
                  ? `${run.step_index} of ${routine.routine_steps.length}`
                  : 'Not started';
              return (
                <Card key={routine.id} onPress={() => navigation.navigate('RoutineDetail', { routineId: routine.id })}>
                  <View style={styles.row}>
                    <Text style={styles.time}>{routine.start_time || 'Any time'}</Text>
                    <Body style={styles.flex}>{routine.title}</Body>
                    <Small>{status}</Small>
                  </View>
                </Card>
              );
            })}
          </View>
        )}

        {/* Check-in and calm plan */}
        <View style={styles.row}>
          <Card color={colors.lavender} style={styles.flex} onPress={() => navigation.navigate('Checkin')}>
            <Text style={styles.cardEmoji}>{checkedIn ? '✅' : '💬'}</Text>
            <Heading>Daily check-in</Heading>
            <Small>{checkedIn ? 'Done for today' : 'How did today go?'}</Small>
          </Card>
          <Card color={colors.blush} style={styles.flex} onPress={() => navigation.navigate('CalmPlan')}>
            <Text style={styles.cardEmoji}>🍃</Text>
            <Heading>Calm plan</Heading>
            <Small>For tough moments</Small>
          </Card>
        </View>

        {/* Next appointment */}
        <Heading>Upcoming appointment</Heading>
        {appointment ? (
          <Card onPress={() => navigation.navigate('Appointments')}>
            <Small>
              {formatDate(appointment.starts_at)} · {formatTime(appointment.starts_at)}
            </Small>
            <Heading>{appointment.services.title}</Heading>
            <Small>
              {appointment.specialists.name} · {appointment.services.mode === 'online' ? 'Online' : 'In person'}
            </Small>
          </Card>
        ) : (
          <Card onPress={() => navigation.navigate('Care')}>
            <Body>Nothing booked. Find a specialist →</Body>
          </Card>
        )}
      </Screen>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconButton: { padding: spacing.sm, borderRadius: 999, backgroundColor: colors.muted },
  flex: { flex: 1 },
  hero: { gap: spacing.sm, padding: spacing.lg },
  list: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  time: { fontWeight: '700', color: colors.primary, minWidth: 64 },
  cardEmoji: { fontSize: 30 },
});
