// One goal: what it is, what the family will try, and its status.

import React, { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../../lib/supabase';
import { formatDate } from '../../lib/dates';
import { GOAL_STATUSES } from '../../lib/options';
import { Body, Button, Card, Chips, Heading, Loading, Screen, Small, Title, showError } from '../../components/ui';
import { colors } from '../../theme';

export default function GoalDetailScreen({ navigation, route }) {
  const { goalId } = route.params;
  const [goal, setGoal] = useState(null);

  useFocusEffect(
    useCallback(() => {
      loadGoal();
    }, [goalId])
  );

  async function loadGoal() {
    const { data, error } = await supabase.from('goals').select('*').eq('id', goalId).single();
    if (error) return showError(error);
    setGoal(data);
  }

  async function changeStatus(status) {
    const { data, error } = await supabase.from('goals').update({ status }).eq('id', goalId).select().single();
    if (error) return showError(error);
    setGoal(data);
  }

  function confirmDelete() {
    Alert.alert('Delete this goal?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const { error } = await supabase.from('goals').delete().eq('id', goalId);
          if (error) return showError(error);
          navigation.goBack();
        },
      },
    ]);
  }

  if (!goal) return <Loading />;

  return (
    <Screen>
      <Small>
        {goal.focus_area} · started {formatDate(goal.created_at)}
      </Small>
      <Title>{goal.title}</Title>

      {goal.outcome ? (
        <Card color={colors.sage}>
          <Small>What success looks like</Small>
          <Body>{goal.outcome}</Body>
        </Card>
      ) : null}

      <Heading>What we will try</Heading>
      {goal.support_steps.length === 0 && <Small>Nothing added yet.</Small>}
      {goal.support_steps.map((step, index) => (
        <Card key={index}>
          <Body>• {step}</Body>
        </Card>
      ))}

      <Chips label="Status" options={GOAL_STATUSES} selected={goal.status} onChange={changeStatus} />

      <Button title="Edit goal" variant="secondary" onPress={() => navigation.navigate('GoalEditor', { goalId })} />
      <Button title="Delete goal" variant="danger" onPress={confirmDelete} />
    </Screen>
  );
}
