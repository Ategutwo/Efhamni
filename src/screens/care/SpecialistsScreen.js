// Find a specialist: search by name, filter by profession and by online / in person.

import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../../lib/supabase';
import { PROFESSIONS } from '../../lib/options';
import { Card, Chips, Field, Heading, Screen, Small, showError } from '../../components/ui';
import { colors } from '../../theme';

const MODES = ['Any', 'Online', 'In person'];

export default function SpecialistsScreen({ navigation }) {
  const [specialists, setSpecialists] = useState([]);
  const [upcomingCount, setUpcomingCount] = useState(0);
  const [search, setSearch] = useState('');
  const [profession, setProfession] = useState('All');
  const [mode, setMode] = useState('Any');

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  async function loadData() {
    const specialistsResult = await supabase.from('specialists').select('*').order('name');
    if (specialistsResult.error) return showError(specialistsResult.error);

    const upcomingResult = await supabase
      .from('appointments')
      .select('id')
      .eq('status', 'booked')
      .gte('starts_at', new Date().toISOString());

    setSpecialists(specialistsResult.data);
    setUpcomingCount(upcomingResult.data?.length || 0);
  }

  const shown = specialists.filter((specialist) => {
    const matchesName = specialist.name.toLowerCase().includes(search.trim().toLowerCase());
    const matchesProfession = profession === 'All' || specialist.profession === profession;
    const matchesMode =
      mode === 'Any' ||
      (mode === 'Online' && specialist.works_online) ||
      (mode === 'In person' && specialist.works_in_person);
    return matchesName && matchesProfession && matchesMode;
  });

  return (
    <Screen>
      <Card color={colors.sage} onPress={() => navigation.navigate('Appointments')}>
        <Heading>📅 My appointments</Heading>
        <Small>{upcomingCount === 1 ? '1 coming up' : `${upcomingCount} coming up`}</Small>
      </Card>

      <Field value={search} onChangeText={setSearch} placeholder="Search by name" />
      <Chips options={['All', ...PROFESSIONS]} selected={profession} onChange={setProfession} />
      <Chips options={MODES} selected={mode} onChange={setMode} />

      {shown.length === 0 && <Small>No specialists match. Try fewer filters.</Small>}
      {shown.map((specialist) => (
        <Card key={specialist.id} onPress={() => navigation.navigate('Specialist', { specialistId: specialist.id })}>
          <Heading>{specialist.name}</Heading>
          <Small>{specialist.profession}</Small>
          <Small>
            📍 {specialist.city} · {[specialist.works_online && 'Online', specialist.works_in_person && 'In person'].filter(Boolean).join(' & ')}
          </Small>
        </Card>
      ))}
    </Screen>
  );
}
