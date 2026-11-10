// Write or change the selected child's calm plan.

import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useApp } from '../../context/AppContext';
import { Button, Field, Heading, Screen, Small, showError } from '../../components/ui';
import { CALM_PLAN_SECTIONS } from './CalmPlanScreen';

// "one\ntwo\n\nthree" -> ["one", "two", "three"]
function linesToList(text) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '');
}

export default function CalmPlanEditorScreen({ navigation }) {
  const { child } = useApp();
  // One text box per section, keyed by the database column name.
  const [lists, setLists] = useState({ warning_signs: '', what_helps: '', calm_places: '', words_to_use: '' });
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase
      .from('calm_plans')
      .select('*')
      .eq('child_id', child.id)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) return;
        setLists({
          warning_signs: data.warning_signs.join('\n'),
          what_helps: data.what_helps.join('\n'),
          calm_places: data.calm_places.join('\n'),
          words_to_use: data.words_to_use.join('\n'),
        });
        setContactName(data.contact_name || '');
        setContactPhone(data.contact_phone || '');
      });
  }, [child.id]);

  async function save() {
    setBusy(true);
    // child_id is the primary key, so upsert creates the plan or replaces the existing one.
    const { error } = await supabase.from('calm_plans').upsert({
      child_id: child.id,
      warning_signs: linesToList(lists.warning_signs),
      what_helps: linesToList(lists.what_helps),
      calm_places: linesToList(lists.calm_places),
      words_to_use: linesToList(lists.words_to_use),
      contact_name: contactName.trim() || null,
      contact_phone: contactPhone.trim() || null,
      updated_at: new Date().toISOString(),
    });
    setBusy(false);
    if (error) return showError(error);
    navigation.goBack();
  }

  return (
    <Screen>
      <Small>Write one idea per line.</Small>
      {CALM_PLAN_SECTIONS.map((section) => (
        <Field
          key={section.field}
          label={section.title}
          value={lists[section.field]}
          onChangeText={(text) => setLists({ ...lists, [section.field]: text })}
          multiline
        />
      ))}

      <Heading>Who to call</Heading>
      <Field label="Name" value={contactName} onChangeText={setContactName} placeholder="e.g. Teta Mariam" />
      <Field label="Phone" value={contactPhone} onChangeText={setContactPhone} keyboardType="phone-pad" />

      <Button title="Save calm plan" onPress={save} busy={busy} />
    </Screen>
  );
}
