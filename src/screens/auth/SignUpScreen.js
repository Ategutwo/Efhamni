import React, { useState } from 'react';
import { Alert } from 'react-native';
import { supabase } from '../../lib/supabase';
import { Button, Field, Screen, Small, showError } from '../../components/ui';

export default function SignUpScreen({ navigation }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function signUp() {
    if (password.length < 6) {
      Alert.alert('Password too short', 'Please use at least 6 characters.');
      return;
    }

    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      // Saved with the login, so the setup screen can fill in the name.
      options: { data: { full_name: fullName.trim() } },
    });
    setBusy(false);

    if (error) {
      showError(error);
    } else if (!data.session) {
      // The Supabase project asks people to confirm their email first.
      Alert.alert('Check your email', 'Open the link we sent you, then sign in.');
      navigation.navigate('SignIn');
    }
    // Otherwise the user is signed in and the app moves on to Setup by itself.
  }

  return (
    <Screen>
      <Field label="Your name" value={fullName} onChangeText={setFullName} autoComplete="name" />
      <Field
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
      />
      <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" />
      <Small>At least 6 characters.</Small>
      <Button title="Create account" onPress={signUp} busy={busy} disabled={!fullName || !email || !password} />
    </Screen>
  );
}
