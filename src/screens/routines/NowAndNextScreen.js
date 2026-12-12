// The child-facing board: a big "Now" card and a smaller "Next" card.
// Progress is saved in routine_runs, so the parent can stop and continue later.

import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { supabase } from '../../lib/supabase';
import { todayString } from '../../lib/dates';
import { Body, Button, Card, Loading, ProgressBar, Screen, Small, showError } from '../../components/ui';
import { colors, radius, spacing } from '../../theme';

export default function NowAndNextScreen({ navigation, route }) {
  const { routineId } = route.params;
  const [routine, setRoutine] = useState(null);
  const [run, setRun] = useState(null);
  const [onBreak, setOnBreak] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    load();
  }, [routineId]);

  async function load() {
    const routineResult = await supabase.from('routines').select('*, routine_steps(*)').eq('id', routineId).single();
    if (routineResult.error) return showError(routineResult.error);
    routineResult.data.routine_steps.sort((a, b) => a.position - b.position);

    // Find today's run of this routine, or start one.
    let runResult = await supabase
      .from('routine_runs')
      .select('*')
      .eq('routine_id', routineId)
      .eq('run_date', todayString())
      .maybeSingle();
    if (!runResult.error && runResult.data === null) {
      runResult = await supabase
        .from('routine_runs')
        .insert({ routine_id: routineId, run_date: todayString() })
        .select()
        .single();
    }
    if (runResult.error) return showError(runResult.error);

    setRoutine(routineResult.data);
    setRun(runResult.data);
  }

  // Move on to the next step. `skipped` is true when the step was skipped, not done.
  async function finishStep(skipped) {
    const steps = routine.routine_steps;
    const changes = {
      step_index: run.step_index + 1,
      skipped_steps: run.skipped_steps + (skipped ? 1 : 0),
      finished: run.step_index + 1 >= steps.length,
    };

    setBusy(true);
    const { data, error } = await supabase.from('routine_runs').update(changes).eq('id', run.id).select().single();
    setBusy(false);
    if (error) return showError(error);

    if (data.finished) {
      navigation.replace('RoutineDone', { runId: data.id, routineTitle: routine.title, total: steps.length });
    } else {
      setRun(data);
    }
  }

  async function startAgain() {
    const { data, error } = await supabase
      .from('routine_runs')
      .update({ step_index: 0, skipped_steps: 0, finished: false })
      .eq('id', run.id)
      .select()
      .single();
    if (error) return showError(error);
    setRun(data);
  }

  if (!routine || !run) return <Loading />;

  const steps = routine.routine_steps;
  const now = steps[run.step_index];
  const next = steps[run.step_index + 1];

  // Already finished earlier today.
  if (run.finished || !now) {
    return (
      <Screen>
        <Card color={colors.sage} style={styles.center}>
          <Text style={styles.bigEmoji}>🎉</Text>
          <Body>{routine.title} is already done today.</Body>
        </Card>
        <Button title="Do it again" variant="secondary" onPress={startAgain} />
      </Screen>
    );
  }

  if (onBreak) {
    return (
      <Screen scroll={false} style={styles.breakPage}>
        <Text style={styles.bigEmoji}>🌿</Text>
        <Text style={styles.nowTitle}>Break time</Text>
        <Body style={styles.centerText}>Take a rest. Breathe slowly. We will carry on when you are ready.</Body>
        <Button title="I'm ready" onPress={() => setOnBreak(false)} />
      </Screen>
    );
  }

  return (
    <Screen>
      <ProgressBar value={run.step_index} total={steps.length} />
      <Small style={styles.centerText}>
        Step {run.step_index + 1} of {steps.length}
      </Small>

      <View style={[styles.board, { backgroundColor: colors.sage }]}>
        <Text style={styles.tag}>NOW</Text>
        <Text style={styles.bigEmoji}>{now.emoji}</Text>
        <Text style={styles.nowTitle}>{now.title}</Text>
        {now.instruction ? <Body style={styles.centerText}>{now.instruction}</Body> : null}
      </View>

      {next ? (
        <View style={[styles.board, { backgroundColor: colors.butter }]}>
          <Text style={styles.tag}>NEXT</Text>
          <Text style={styles.nextEmoji}>{next.emoji}</Text>
          <Text style={styles.nextTitle}>{next.title}</Text>
        </View>
      ) : (
        <View style={[styles.board, { backgroundColor: colors.butter }]}>
          <Text style={styles.tag}>NEXT</Text>
          <Text style={styles.nextTitle}>All done! 🎉</Text>
        </View>
      )}

      <Button title={`Done with ${now.title.toLowerCase()}`} onPress={() => finishStep(false)} busy={busy} />
      <View style={styles.row}>
        <Button title="Take a break" variant="secondary" style={styles.flex} onPress={() => setOnBreak(true)} />
        <Button title="Skip" variant="secondary" style={styles.flex} onPress={() => finishStep(true)} disabled={busy} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  board: { borderRadius: radius.lg, padding: spacing.lg, alignItems: 'center', gap: spacing.sm },
  tag: { alignSelf: 'flex-start', fontWeight: '800', letterSpacing: 1, color: colors.primary },
  bigEmoji: { fontSize: 96, textAlign: 'center' },
  nowTitle: { fontSize: 34, fontWeight: '800', color: colors.text, textAlign: 'center' },
  nextEmoji: { fontSize: 56 },
  nextTitle: { fontSize: 26, fontWeight: '700', color: colors.text },
  center: { alignItems: 'center' },
  centerText: { textAlign: 'center' },
  row: { flexDirection: 'row', gap: spacing.md },
  flex: { flex: 1 },
  breakPage: { justifyContent: 'center', alignItems: 'center', gap: spacing.lg },
});
