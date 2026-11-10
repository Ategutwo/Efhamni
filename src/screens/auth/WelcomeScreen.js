import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../lib/supabase';
import { Body, Button, Card, Small, Title, showError } from '../../components/ui';
import { colors, spacing } from '../../theme';

// The demo family that supabase/seed.sql creates.
const DEMO_EMAIL = 'demo@efhamni.test';
const DEMO_PASSWORD = 'Efhamni-demo';

export default function WelcomeScreen({ navigation }) {
  const [busy, setBusy] = useState(false);

  async function openDemo() {
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: DEMO_EMAIL, password: DEMO_PASSWORD });
    setBusy(false);
    if (error) showError(error);
    // On success the app switches to the main screens by itself (see AppContext).
  }

  return (
    <SafeAreaView style={styles.page}>
      <View style={styles.hero}>
        <Text style={styles.logo}>🌿</Text>
        <Title style={styles.name}>Efhamni</Title>
        <Small style={styles.meaning}>"Understand me"</Small>
        <Body style={styles.tagline}>
          A little structure for every day. Plan routines, notice progress and find support for your child.
        </Body>
      </View>

      <View style={styles.actions}>
        <Button title="Create account" onPress={() => navigation.navigate('SignUp')} />
        <Button title="Sign in" variant="secondary" onPress={() => navigation.navigate('SignIn')} />
        <Card color={colors.butter} style={styles.demo}>
          <Body>Just looking? Open the demo family of Ahmed, Omar and Noor.</Body>
          <Button title="Try the demo" variant="link" onPress={openDemo} busy={busy} />
        </Card>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background, padding: spacing.lg, justifyContent: 'space-between' },
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  logo: { fontSize: 72 },
  name: { fontSize: 40 },
  meaning: { fontStyle: 'italic' },
  tagline: { textAlign: 'center', marginTop: spacing.md, color: colors.textSecondary },
  actions: { gap: spacing.md },
  demo: { alignItems: 'center' },
});
