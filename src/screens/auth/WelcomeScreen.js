import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Body, Small, Title } from '../../components/ui';
import { colors, spacing } from '../../theme';

export default function WelcomeScreen() {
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
});
