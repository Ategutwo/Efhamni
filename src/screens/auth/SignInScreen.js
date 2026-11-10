import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Button, Field, Screen, showError } from '../../components/ui';

export default function SignInScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function signIn() {
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) showError(error);
    // On success the app switches to the main screens by itself (see AppContext).
  }

  return (
    <Screen>
      <Field
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
      />
      <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" />
      <Button title="Sign in" onPress={signIn} busy={busy} disabled={!email || !password} />
      <Button title="Forgot your password?" variant="link" onPress={() => navigation.navigate('ForgotPassword')} />
    </Screen>
  );
}
