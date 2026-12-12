// The observation journal: every note about the selected child, newest first.

import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../../lib/supabase';
import { useApp } from '../../context/AppContext';
import { formatDate } from '../../lib/dates';
import { OBSERVATION_CATEGORIES } from '../../lib/options';
import { Body, Button, Card, Chips, ChildSwitcher, EmptyState, Heading, Screen, Small, showError } from '../../components/ui';

export default function ObservationsScreen({ navigation }) {
  const { child } = useApp();
  const [observations, setObservations] = useState(null);
  const [category, setCategory] = useState('All');

  useFocusEffect(
    useCallback(() => {
      loadObservations();
    }, [child.id])
  );

  async function loadObservations() {
    const { data, error } = await supabase
      .from('observations')
      .select('*')
      .eq('child_id', child.id)
      .order('happened_at', { ascending: false });
    if (error) return showError(error);
    setObservations(data);
  }

  const shown = (observations || []).filter((o) => category === 'All' || o.category === category);

  return (
    <Screen>
      <ChildSwitcher />
      <Button title="+ Add observation" onPress={() => navigation.navigate('ObservationEditor')} />
      <Chips options={['All', ...OBSERVATION_CATEGORIES]} selected={category} onChange={setCategory} />

      {observations !== null && shown.length === 0 && (
        <EmptyState emoji="📝" title="No observations here" text="Write down small moments: what happened, and what helped." />
      )}

      {shown.map((observation) => (
        <Card
          key={observation.id}
          onPress={() => navigation.navigate('ObservationEditor', { observationId: observation.id })}
        >
          <Small>
            {formatDate(observation.happened_at)} · {observation.category}
          </Small>
          {observation.title ? <Heading>{observation.title}</Heading> : null}
          <Body>{observation.body}</Body>
        </Card>
      ))}
    </Screen>
  );
}
