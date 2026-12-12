// Every child in the family. Tap one to edit, or add another.

import React from 'react';
import { useApp } from '../../context/AppContext';
import { Button, Card, Heading, Screen, Small } from '../../components/ui';
import { cardColors } from '../../theme';

export default function ChildrenScreen({ navigation }) {
  const { children, child: selected } = useApp();

  return (
    <Screen>
      {children.map((child, index) => (
        <Card
          key={child.id}
          color={cardColors[index % cardColors.length]}
          onPress={() => navigation.navigate('ChildEditor', { childId: child.id })}
        >
          <Heading>
            {child.name}
            {child.id === selected.id ? '  ✓' : ''}
          </Heading>
          <Small>{child.birth_year ? `Born ${child.birth_year}` : 'Year of birth not added'}</Small>
          {child.interests ? <Small>Loves: {child.interests}</Small> : null}
        </Card>
      ))}
      <Small>✓ is the child the app is showing now. Switch at the top of Today, Routines or Progress.</Small>
      <Button title="+ Add a child" onPress={() => navigation.navigate('ChildEditor')} />
    </Screen>
  );
}
