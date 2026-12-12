// The selected child's calm plan: signs, what helps, calm places, words to use, and who to call.

import React, { useCallback, useState } from 'react';
import { Linking } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../../lib/supabase';
import { useApp } from '../../context/AppContext';
import { Body, Button, Card, ChildSwitcher, EmptyState, Heading, Loading, Screen, Small, showError } from '../../components/ui';
import { colors } from '../../theme';

// The four lists in a calm plan, in the order they are shown.
export const CALM_PLAN_SECTIONS = [
  { field: 'warning_signs', title: 'Signs it is getting too much', color: colors.blush },
  { field: 'what_helps', title: 'What helps', color: colors.sage },
  { field: 'calm_places', title: 'Calm places', color: colors.sky },
  { field: 'words_to_use', title: 'Words to use', color: colors.lavender },
];

export default function CalmPlanScreen({ navigation }) {
  const { child } = useApp();
  const [plan, setPlan] = useState(undefined); // undefined = loading, null = no plan yet

  useFocusEffect(
    useCallback(() => {
      loadPlan();
    }, [child.id])
  );

  async function loadPlan() {
    const { data, error } = await supabase.from('calm_plans').select('*').eq('child_id', child.id).maybeSingle();
    if (error) return showError(error);
    setPlan(data);
  }

  if (plan === undefined) return <Loading />;

  if (plan === null) {
    return (
      <Screen>
        <ChildSwitcher />
        <EmptyState
          emoji="🍃"
          title={`No calm plan for ${child.name} yet`}
          text="Write down what you know works, so anyone looking after your child can help in a hard moment."
        >
          <Button title="Create calm plan" onPress={() => navigation.navigate('CalmPlanEditor')} />
        </EmptyState>
      </Screen>
    );
  }

  return (
    <Screen>
      <ChildSwitcher />
      {CALM_PLAN_SECTIONS.map((section) => (
        <Card key={section.field} color={section.color}>
          <Heading>{section.title}</Heading>
          {plan[section.field].length === 0 && <Small>Nothing added yet.</Small>}
          {plan[section.field].map((item, index) => (
            <Body key={index}>• {item}</Body>
          ))}
        </Card>
      ))}

      {plan.contact_name ? (
        <Card>
          <Heading>Who to call</Heading>
          <Body>{plan.contact_name}</Body>
          {plan.contact_phone ? (
            <Button
              title={`Call ${plan.contact_phone}`}
              variant="secondary"
              onPress={() => Linking.openURL(`tel:${plan.contact_phone.replace(/\s/g, '')}`)}
            />
          ) : null}
        </Card>
      ) : null}

      <Button title="Edit calm plan" variant="secondary" onPress={() => navigation.navigate('CalmPlanEditor')} />
    </Screen>
  );
}
