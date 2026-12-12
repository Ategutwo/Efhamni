// Confirms a new or moved appointment.

import React, { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { supabase } from '../../lib/supabase';
import { formatDate, formatTime } from '../../lib/dates';
import { Body, Button, Card, Heading, Loading, Screen, Small, Title, showError } from '../../components/ui';
import { colors, spacing } from '../../theme';

export default function BookingDoneScreen({ navigation, route }) {
  const { appointmentId, moved } = route.params;
  const [appointment, setAppointment] = useState(null);

  useEffect(() => {
    supabase
      .from('appointments')
      .select('*, specialists(name), services(title, duration_minutes, mode), children(name)')
      .eq('id', appointmentId)
      .single()
      .then(({ data, error }) => {
        if (error) return showError(error);
        setAppointment(data);
      });
  }, [appointmentId]);

  if (!appointment) return <Loading />;

  return (
    <Screen>
      <Card color={colors.sage} style={styles.center}>
        <Text style={styles.emoji}>✅</Text>
        <Title style={styles.centerText}>{moved ? 'Appointment moved' : 'You are booked'}</Title>
      </Card>

      <Card>
        <Heading>{appointment.services.title}</Heading>
        <Body>
          {formatDate(appointment.starts_at)} at {formatTime(appointment.starts_at)}
        </Body>
        <Small>
          {appointment.specialists.name} · {appointment.services.duration_minutes} min ·{' '}
          {appointment.services.mode === 'online' ? 'Online' : 'In person'}
        </Small>
        <Small>For {appointment.children.name}</Small>
      </Card>

      <Button
        title="See my appointments"
        // A moved appointment came from the Appointments screen, so just go back to it.
        onPress={() => (moved ? navigation.goBack() : navigation.replace('Appointments'))}
      />
      <Button title="Back to today" variant="secondary" onPress={() => navigation.popTo('Main', { screen: 'Today' })} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: spacing.sm, padding: spacing.lg },
  centerText: { textAlign: 'center' },
  emoji: { fontSize: 64 },
});
