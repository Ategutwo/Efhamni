// Pick a child, a day and a free time, then book.
// Also used to move an existing appointment (when route.params.appointmentId is given).

import React, { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { supabase } from '../../lib/supabase';
import { useApp } from '../../context/AppContext';
import { addDays, formatDate, parseDate, toDateString } from '../../lib/dates';
import { Button, Card, Chips, Field, Heading, Loading, Screen, Small, showError } from '../../components/ui';
import { colors } from '../../theme';

// Days specialists work: 0 = Sunday ... 6 = Saturday. Sunday to Thursday here;
// change it to match your country.
const WORKING_DAYS = [0, 1, 2, 3, 4];

// The times a session can start each working day.
const SLOT_TIMES = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00'];

// The next `count` working days, starting tomorrow, as "2026-11-11" strings.
function nextWorkingDays(count) {
  const days = [];
  let offset = 1;
  while (days.length < count) {
    const date = addDays(offset);
    if (WORKING_DAYS.includes(date.getDay())) days.push(toDateString(date));
    offset += 1;
  }
  return days;
}

// "2026-11-11" + "09:00" -> a Date in the phone's time zone.
function slotDate(dayString, timeString) {
  const date = parseDate(dayString);
  const [hours, minutes] = timeString.split(':').map(Number);
  date.setHours(hours, minutes, 0, 0);
  return date;
}

export default function BookingScreen({ navigation, route }) {
  const appointmentId = route.params?.appointmentId; // set when moving an appointment
  const { children, child } = useApp();
  const days = nextWorkingDays(10);

  const [specialist, setSpecialist] = useState(null);
  const [service, setService] = useState(null);
  const [childId, setChildId] = useState(child.id);
  const [day, setDay] = useState(days[0]);
  const [takenTimes, setTakenTimes] = useState([]); // already-booked start times, in milliseconds
  const [time, setTime] = useState(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    navigation.setOptions({ title: appointmentId ? 'Change time' : 'Book appointment' });
    loadDetails();
  }, []);

  // Whenever the day changes, find out which times are already taken.
  useEffect(() => {
    if (specialist) loadTakenTimes();
  }, [specialist, day]);

  async function loadDetails() {
    let specialistId = route.params?.specialistId;
    let serviceId = route.params?.serviceId;

    // When moving an appointment, take everything from the appointment itself.
    if (appointmentId) {
      const { data, error } = await supabase.from('appointments').select('*').eq('id', appointmentId).single();
      if (error) return showError(error);
      specialistId = data.specialist_id;
      serviceId = data.service_id;
      setChildId(data.child_id);
      setNote(data.note || '');
    }

    const specialistResult = await supabase.from('specialists').select('*').eq('id', specialistId).single();
    const serviceResult = await supabase.from('services').select('*').eq('id', serviceId).single();
    if (specialistResult.error) return showError(specialistResult.error);
    if (serviceResult.error) return showError(serviceResult.error);
    setSpecialist(specialistResult.data);
    setService(serviceResult.data);
  }

  async function loadTakenTimes() {
    setTime(null);
    const start = parseDate(day);
    const end = parseDate(day);
    end.setDate(end.getDate() + 1);

    // booked_times is a small database function (see the schema file). It returns
    // only start times, so we never see who else booked.
    const { data, error } = await supabase.rpc('booked_times', {
      for_specialist: specialist.id,
      from_time: start.toISOString(),
      to_time: end.toISOString(),
    });
    if (error) return showError(error);
    setTakenTimes(data.map((startsAt) => new Date(startsAt).getTime()));
  }

  async function book() {
    if (!time) return Alert.alert('Please choose a time');

    const startsAt = slotDate(day, time).toISOString();
    setBusy(true);
    const { data, error } = appointmentId
      ? await supabase
          .from('appointments')
          .update({ starts_at: startsAt, note: note.trim() || null })
          .eq('id', appointmentId)
          .select('id')
          .single()
      : await supabase
          .from('appointments')
          .insert({
            child_id: childId,
            specialist_id: specialist.id,
            service_id: service.id,
            starts_at: startsAt,
            note: note.trim() || null,
          })
          .select('id')
          .single();
    setBusy(false);

    // 23505 = the database's "one booking per slot" rule stopped a double booking.
    if (error?.code === '23505') {
      Alert.alert('Sorry, that time was just taken', 'Please choose another time.');
      return loadTakenTimes();
    }
    if (error) return showError(error);

    navigation.replace('BookingDone', { appointmentId: data.id, moved: Boolean(appointmentId) });
  }

  if (!specialist || !service) return <Loading />;

  const freeTimes = SLOT_TIMES.filter((slot) => !takenTimes.includes(slotDate(day, slot).getTime()));

  return (
    <Screen>
      <Card color={colors.sky}>
        <Heading>{service.title}</Heading>
        <Small>
          {specialist.name} · {service.duration_minutes} min · {service.mode === 'online' ? 'Online' : 'In person'}
        </Small>
      </Card>

      {!appointmentId && children.length > 1 && (
        <Chips
          label="For"
          options={children.map((c) => ({ value: c.id, label: c.name }))}
          selected={childId}
          onChange={setChildId}
        />
      )}

      <Chips
        label="Day"
        options={days.map((d) => ({ value: d, label: formatDate(d) }))}
        selected={day}
        onChange={setDay}
      />

      {freeTimes.length === 0 ? (
        <Small>No free times on this day. Please try another day.</Small>
      ) : (
        <Chips label="Time" options={freeTimes} selected={time} onChange={setTime} />
      )}

      <Field
        label="Anything the specialist should know? (optional)"
        value={note}
        onChangeText={setNote}
        multiline
      />

      <Button title={appointmentId ? 'Move appointment' : 'Book appointment'} onPress={book} busy={busy} disabled={!time} />
    </Screen>
  );
}
