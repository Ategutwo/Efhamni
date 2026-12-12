// The selected child's goals, filtered by status.

import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../../lib/supabase';
import { useApp } from '../../context/AppContext';
import { GOAL_STATUSES } from '../../lib/options';
import { Button, Card, Chips, ChildSwitcher, EmptyState, Heading, Screen, Small, showError } from '../../components/ui';
import { cardColors } from '../../theme';

export default function GoalsScreen({ navigation }) {
  const { child } = useApp();
  const [goals, setGoals] = useState(null);
  const [status, setStatus] = useState('working_on');

  useFocusEffect(
    useCallback(() => {
      loadGoals();
    }, [child.id])
  );

  async function loadGoals() {
    const { data, error } = await supabase
      .from('goals')
      .select('*')
      .eq('child_id', child.id)
      .order('created_at', { ascending: false });
    if (error) return showError(error);
    setGoals(data);
  }

  const shown = (goals || []).filter((goal) => goal.status === status);

  return (
    <Screen>
      <ChildSwitcher />
      <Button title="+ New goal" onPress={() => navigation.navigate('GoalEditor')} />
      <Chips options={GOAL_STATUSES} selected={status} onChange={setStatus} />

      {goals !== null && shown.length === 0 && (
        <EmptyState emoji="🎯" title="No goals here" text="A goal is something small your family is working towards together." />
      )}

      {shown.map((goal, index) => (
        <Card
          key={goal.id}
          color={cardColors[index % cardColors.length]}
          onPress={() => navigation.navigate('GoalDetail', { goalId: goal.id })}
        >
          <Small>{goal.focus_area}</Small>
          <Heading>{goal.title}</Heading>
          <Small>{goal.support_steps.length} things to try</Small>
        </Card>
      ))}
    </Screen>
  );
}
