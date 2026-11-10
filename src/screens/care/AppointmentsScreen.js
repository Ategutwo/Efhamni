// Every appointment for the family: upcoming ones first, then past and cancelled.

import React, { useCallback, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../../lib/supabase';
import { formatDate, formatTime } from '../../lib/dates';
import { Body, Button, Card, EmptyState, Heading, Loading, Screen, Small, showError } from '../../components/ui';
import { colors, spacing } from '../../theme';

export default function AppointmentsScreen({ navigation }) {
  const [appointments, setAppointments] = useState(null);

  useFocusEffect(
    useCallback(() => {
      loadAppointments();
    }, [])
  );

  async function loadAppointments() {
    // The names in brackets pull in the linked specialist, service and child.
    const { data, error } = await supabase
      .from('appointments')
      .select('*, specialists(name), services(title, duration_minutes, mode), children(name)')
      .order('starts_at');
    if (error) return showError(error);
    setAppointments(data);
  }

  function confirmCancel(appointment) {
    Alert.alert('Cancel this appointment?', `${appointment.services.title} with ${appointment.specialists.name}`, [
      { text: 'Keep it', style: 'cancel' },
      {
        text: 'Cancel appointment',
        style: 'destructive',
        onPress: async () => {
          const { error } = await supabase.from('appointments').update({ status: 'cancelled' }).eq('id', appointment.id);
          if (error) return showError(error);
          loadAppointments();
        },
      },
    ]);
  }

  if (appointments === null) return <Loading />;

  const now = new Date();
  const upcoming = appointments.filter((a) => a.status === 'booked' && new Date(a.starts_at) >= now);
  const earlier = appointments.filter((a) => !upcoming.includes(a)).reverse(); // newest first

  return (
    <Screen>
      <Heading>Coming up</Heading>
      {upcoming.length === 0 && (
        <EmptyState emoji="📅" title="Nothing booked" text="Find a specialist in the Care tab to book a session." />
      )}
      {upcoming.map((appointment) => (
        <Card key={appointment.id} color={colors.sky}>
          <AppointmentInfo appointment={appointment} />
          <View style={styles.row}>
            <Button
              title="Change time"
              variant="secondary"
              style={styles.flex}
              onPress={() => navigation.navigate('Booking', { appointmentId: appointment.id })}
            />
            <Button title="Cancel" variant="danger" style={styles.flex} onPress={() => confirmCancel(appointment)} />
          </View>
        </Card>
      ))}

      {earlier.length > 0 && <Heading>Past and cancelled</Heading>}
      {earlier.map((appointment) => (
        <Card key={appointment.id} style={styles.faded}>
          <AppointmentInfo appointment={appointment} />
          <Small>{appointment.status === 'cancelled' ? 'Cancelled' : 'Done'}</Small>
        </Card>
      ))}
    </Screen>
  );
}

function AppointmentInfo({ appointment }) {
  return (
    <View style={styles.info}>
      <Small>
        {formatDate(appointment.starts_at)} · {formatTime(appointment.starts_at)}
      </Small>
      <Heading>{appointment.services.title}</Heading>
      <Body>
        {appointment.specialists.name} · {appointment.services.mode === 'online' ? 'Online' : 'In person'}
      </Body>
      <Small>For {appointment.children.name}</Small>
      {appointment.note ? <Small>Note: {appointment.note}</Small> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  flex: { flex: 1 },
  info: { gap: 2 },
  faded: { opacity: 0.7 },
});
