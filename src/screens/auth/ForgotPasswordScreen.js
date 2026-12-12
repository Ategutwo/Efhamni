import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Body, Button, Card, Field, Screen, showError } from '../../components/ui';
import { colors } from '../../theme';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function sendLink() {
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
    setBusy(false);
    if (error) showError(error);
    else setSent(true);
  }

  if (sent) {
    return (
      <Screen>
        <Card color={colors.sage}>
          <Body>If an account uses {email}, we have sent it a link to choose a new password.</Body>
        </Card>
      </Screen>
    );
  }

  return (
    <Screen>
      <Body>Enter your email and we will send you a link to reset your password.</Body>
      <Field
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <Button title="Send link" onPress={sendLink} busy={busy} disabled={!email} />
    </Screen>
  );
}
