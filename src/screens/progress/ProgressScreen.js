// Progress: links to the daily check-in, goals and the observation journal.

import React from 'react';
import { useApp } from '../../context/AppContext';
import { Card, ChildSwitcher, Heading, Screen, Small } from '../../components/ui';
import { colors } from '../../theme';

export default function ProgressScreen({ navigation }) {
  const { child } = useApp();

  return (
    <Screen>
      <ChildSwitcher />
      <Heading>{child.name}'s progress</Heading>

      <Card color={colors.lavender} onPress={() => navigation.navigate('Checkin')}>
        <Heading>💬 Daily check-in</Heading>
        <Small>Note how today went and what helped.</Small>
      </Card>
      <Card color={colors.sky} onPress={() => navigation.navigate('Goals')}>
        <Heading>🎯 Goals</Heading>
        <Small>What you are working towards</Small>
      </Card>
      <Card color={colors.butter} onPress={() => navigation.navigate('Observations')}>
        <Heading>📝 Observation journal</Heading>
        <Small>Small moments worth remembering</Small>
      </Card>
    </Screen>
  );
}
