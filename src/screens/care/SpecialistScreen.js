// A specialist's profile and the services you can book with them.

import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { supabase } from '../../lib/supabase';
import { Body, Button, Card, Heading, Loading, Screen, Small, Title, showError } from '../../components/ui';
import { colors, spacing } from '../../theme';

export default function SpecialistScreen({ navigation, route }) {
  const { specialistId } = route.params;
  const [specialist, setSpecialist] = useState(null);

  useEffect(() => {
    // "services(*)" also loads every service that belongs to this specialist.
    supabase
      .from('specialists')
      .select('*, services(*)')
      .eq('id', specialistId)
      .single()
      .then(({ data, error }) => {
        if (error) return showError(error);
        setSpecialist(data);
      });
  }, [specialistId]);

  if (!specialist) return <Loading />;

  return (
    <Screen>
      <View>
        <Title>{specialist.name}</Title>
        <Small>{specialist.profession}</Small>
      </View>

      <Card color={colors.sky}>
        <Body>📍 {specialist.city}</Body>
        <Body>🗣️ {specialist.languages.join(', ')}</Body>
        <Body>
          💻 {[specialist.works_online && 'Online', specialist.works_in_person && 'In person'].filter(Boolean).join(' & ')}
        </Body>
      </Card>

      {specialist.bio ? <Body>{specialist.bio}</Body> : null}

      <Heading>Book a session</Heading>
      {specialist.services.map((service) => (
        <Card key={service.id} style={styles.service}>
          <Heading>{service.title}</Heading>
          <Small>
            {service.duration_minutes} minutes · {service.mode === 'online' ? 'Online' : 'In person'}
          </Small>
          <Button
            title="Choose a time"
            onPress={() => navigation.navigate('Booking', { specialistId, serviceId: service.id })}
          />
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  service: { gap: spacing.sm },
});
