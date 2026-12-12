// A summary of the last seven days, with links to check-ins, observations and goals.

import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../../lib/supabase';
import { useApp } from '../../context/AppContext';
import { SHORT_DAY_NAMES, addDays, formatDate, toDateString } from '../../lib/dates';
import { feelingFor } from '../../lib/options';
import { Body, Card, ChildSwitcher, Heading, Screen, Small, showError } from '../../components/ui';
import { colors, spacing } from '../../theme';

export default function ProgressScreen({ navigation }) {
  const { child } = useApp();
  const [checkins, setCheckins] = useState([]);
  const [observations, setObservations] = useState([]);
  const [routinesFinished, setRoutinesFinished] = useState(0);
  const [activeGoals, setActiveGoals] = useState(0);

  useFocusEffect(
    useCallback(() => {
      loadProgress();
    }, [child.id])
  );

  async function loadProgress() {
    const weekAgo = addDays(-6);

    const checkinsResult = await supabase
      .from('checkins')
      .select('checkin_date, feeling')
      .eq('child_id', child.id)
      .gte('checkin_date', toDateString(weekAgo));
    if (checkinsResult.error) return showError(checkinsResult.error);

    const observationsResult = await supabase
      .from('observations')
      .select('id, title, category, body, happened_at')
      .eq('child_id', child.id)
      .order('happened_at', { ascending: false })
      .limit(20);

    const goalsResult = await supabase
      .from('goals')
      .select('id')
      .eq('child_id', child.id)
      .eq('status', 'working_on');

    // Finished routine runs this week: first find this child's routines, then their runs.
    const routinesResult = await supabase.from('routines').select('id').eq('child_id', child.id);
    const routineIds = (routinesResult.data || []).map((routine) => routine.id);
    const runsResult = await supabase
      .from('routine_runs')
      .select('id')
      .in('routine_id', routineIds)
      .eq('finished', true)
      .gte('run_date', toDateString(weekAgo));

    setCheckins(checkinsResult.data);
    setObservations(observationsResult.data || []);
    setActiveGoals(goalsResult.data?.length || 0);
    setRoutinesFinished(runsResult.data?.length || 0);
  }

  // The last seven days, oldest first, with the feeling recorded on each.
  const days = [-6, -5, -4, -3, -2, -1, 0].map((offset) => {
    const date = addDays(offset);
    const checkin = checkins.find((c) => c.checkin_date === toDateString(date));
    return { label: SHORT_DAY_NAMES[date.getDay()], emoji: checkin ? feelingFor(checkin.feeling).emoji : '·' };
  });

  const weekStart = addDays(-6);
  const observationsThisWeek = observations.filter((o) => new Date(o.happened_at) >= weekStart).length;

  return (
    <Screen>
      <ChildSwitcher />
      <Heading>{child.name}'s last 7 days</Heading>

      <View style={styles.row}>
        <Stat number={routinesFinished} label="routines finished" color={colors.sage} />
        <Stat number={checkins.length} label="check-ins" color={colors.lavender} />
        <Stat number={observationsThisWeek} label="observations" color={colors.butter} />
      </View>

      <Card>
        <Small>How each day felt</Small>
        <View style={styles.days}>
          {days.map((day, index) => (
            <View key={index} style={styles.day}>
              <Text style={styles.dayEmoji}>{day.emoji}</Text>
              <Small>{day.label}</Small>
            </View>
          ))}
        </View>
      </Card>

      <Card color={colors.lavender} onPress={() => navigation.navigate('Checkin')}>
        <Heading>💬 Daily check-in</Heading>
        <Small>Note how today went and what helped.</Small>
      </Card>
      <Card color={colors.sky} onPress={() => navigation.navigate('Goals')}>
        <Heading>🎯 Goals</Heading>
        <Small>{activeGoals} you are working on</Small>
      </Card>
      <Card color={colors.butter} onPress={() => navigation.navigate('Observations')}>
        <Heading>📝 Observation journal</Heading>
        <Small>Small moments worth remembering</Small>
      </Card>

      <Heading>Recent observations</Heading>
      {observations.length === 0 && <Small>Nothing yet. Add one from the journal.</Small>}
      {observations.slice(0, 3).map((observation) => (
        <Card
          key={observation.id}
          onPress={() => navigation.navigate('ObservationEditor', { observationId: observation.id })}
        >
          <Small>
            {formatDate(observation.happened_at)} · {observation.category}
          </Small>
          <Body>{observation.title || observation.body}</Body>
        </Card>
      ))}
    </Screen>
  );
}

function Stat({ number, label, color }) {
  return (
    <Card color={color} style={styles.stat}>
      <Text style={styles.statNumber}>{number}</Text>
      <Small style={styles.statLabel}>{label}</Small>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  stat: { flex: 1, alignItems: 'center' },
  statNumber: { fontSize: 28, fontWeight: '800', color: colors.text },
  statLabel: { textAlign: 'center' },
  days: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.sm },
  day: { alignItems: 'center', gap: 2 },
  dayEmoji: { fontSize: 24 },
});
