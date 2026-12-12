// Stands in for a tab whose real screen is not built yet.
// Removed once every tab has its own screen.

import React from 'react';
import { supabase } from '../lib/supabase';
import { Button, EmptyState, Screen } from '../components/ui';

export default function ComingSoonScreen({ route }) {
  return (
    <Screen>
      <EmptyState emoji="🚧" title={`${route.name} is coming soon`} text="This part of the app is still being built." />
      <Button title="Sign out" variant="link" onPress={() => supabase.auth.signOut()} />
    </Screen>
  );
}
