// The building blocks every screen is made from.
// Change a style here and it changes across the whole app.

import React from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { colors, radius, spacing } from '../theme';

// Shows a database or network error to the user.
export function showError(error) {
  Alert.alert('Something went wrong', error?.message || 'Please try again.');
}

// The page every screen sits on. Scrolls by default.
export function Screen({ children, scroll = true, style }) {
  const content = scroll ? (
    <ScrollView
      contentContainerStyle={[styles.screenContent, style]}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.screenContent, styles.fill, style]}>{children}</View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
      {content}
    </KeyboardAvoidingView>
  );
}

// ---- Text ----

// Extra props (like onPress) are passed on to React Native's <Text>.

export function Title({ style, ...props }) {
  return <Text style={[styles.title, style]} {...props} />;
}

export function Heading({ style, ...props }) {
  return <Text style={[styles.heading, style]} {...props} />;
}

export function Body({ style, ...props }) {
  return <Text style={[styles.body, style]} {...props} />;
}

export function Small({ style, ...props }) {
  return <Text style={[styles.small, style]} {...props} />;
}

// ---- Buttons ----

// variant: 'primary' (green), 'secondary' (outlined), 'danger' (red text) or 'link' (text only)
export function Button({ title, onPress, variant = 'primary', disabled = false, busy = false, style }) {
  const inactive = disabled || busy;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={inactive}
      style={({ pressed }) => [
        styles.button,
        styles[`button_${variant}`],
        pressed && styles.pressed,
        inactive && styles.disabled,
        style,
      ]}
    >
      {busy ? (
        <ActivityIndicator color={variant === 'primary' ? colors.onPrimary : colors.primary} />
      ) : (
        <Text style={[styles.buttonText, styles[`buttonText_${variant}`]]}>{title}</Text>
      )}
    </Pressable>
  );
}

// ---- Cards ----

// A rounded box. Pass onPress to make it tappable.
export function Card({ children, color = colors.surface, onPress, style }) {
  const cardStyle = [styles.card, { backgroundColor: color }, color === colors.surface && styles.cardBorder, style];
  if (!onPress) return <View style={cardStyle}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [cardStyle, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

// ---- Inputs ----

export function Field({ label, style, multiline, ...inputProps }) {
  return (
    <View style={styles.field}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={colors.textSecondary}
        style={[styles.input, multiline && styles.inputMultiline, style]}
        multiline={multiline}
        {...inputProps}
      />
    </View>
  );
}

// A row of tappable choices.
//   options:  ['Sleep', 'Mealtimes']  or  [{ value: 'paused', label: 'Paused' }]
//   multiple: false -> `selected` is one value, true -> `selected` is an array
//   max:      the most that can be picked when multiple is true
export function Chips({ label, options, selected, onChange, multiple = false, max }) {
  function isSelected(value) {
    return multiple ? selected.includes(value) : selected === value;
  }

  function toggle(value) {
    if (!multiple) {
      onChange(value);
    } else if (selected.includes(value)) {
      onChange(selected.filter((item) => item !== value));
    } else if (max && selected.length >= max) {
      Alert.alert(`You can choose up to ${max}`, 'Remove one first to pick another.');
    } else {
      onChange([...selected, value]);
    }
  }

  return (
    <View style={styles.field}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={styles.chips}>
        {options.map((option) => {
          const value = typeof option === 'string' ? option : option.value;
          const text = typeof option === 'string' ? option : `${option.emoji ? option.emoji + ' ' : ''}${option.label}`;
          const on = isSelected(value);
          return (
            <Pressable
              key={value}
              accessibilityRole={multiple ? 'checkbox' : 'radio'}
              accessibilityState={{ checked: on }}
              onPress={() => toggle(value)}
              style={[styles.chip, on && styles.chipOn]}
            >
              <Text style={[styles.chipText, on && styles.chipTextOn]}>{text}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// ---- Feedback ----

export function Loading() {
  return (
    <View style={[styles.screen, styles.center]}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

export function EmptyState({ emoji = '🌱', title, text, children }) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyEmoji}>{emoji}</Text>
      <Heading style={styles.centerText}>{title}</Heading>
      {text ? <Body style={[styles.centerText, styles.secondary]}>{text}</Body> : null}
      {children}
    </View>
  );
}

// A bar showing how many of `total` are done.
export function ProgressBar({ value, total }) {
  const percent = total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 0;
  return (
    <View style={styles.progressTrack} accessibilityLabel={`${value} of ${total} done`}>
      <View style={[styles.progressFill, { width: `${percent}%` }]} />
    </View>
  );
}

// Lets the parent switch between children. Hidden when there is only one child.
export function ChildSwitcher() {
  const { children, child, selectChild } = useApp();
  if (children.length < 2) return null;
  return (
    <View style={[styles.chips, styles.switcher]}>
      {children.map((c) => {
        const on = c.id === child?.id;
        return (
          <Pressable
            key={c.id}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => selectChild(c.id)}
            style={[styles.chip, on && styles.chipOn]}
          >
            <Text style={[styles.chipText, on && styles.chipTextOn]}>{c.name}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  screenContent: { padding: spacing.md, paddingBottom: spacing.xl, gap: spacing.md },
  fill: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  centerText: { textAlign: 'center' },
  secondary: { color: colors.textSecondary },

  title: { fontSize: 30, fontWeight: '800', color: colors.text },
  heading: { fontSize: 20, fontWeight: '700', color: colors.text },
  body: { fontSize: 16, lineHeight: 23, color: colors.text },
  small: { fontSize: 14, color: colors.textSecondary },

  button: {
    minHeight: 52,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button_primary: { backgroundColor: colors.primary },
  button_secondary: { borderWidth: 1.5, borderColor: colors.primary, backgroundColor: colors.surface },
  button_danger: { borderWidth: 1.5, borderColor: colors.danger, backgroundColor: colors.surface },
  button_link: { minHeight: 40 },
  buttonText: { fontSize: 16, fontWeight: '700' },
  buttonText_primary: { color: colors.onPrimary },
  buttonText_secondary: { color: colors.primary },
  buttonText_danger: { color: colors.danger },
  buttonText_link: { color: colors.primary, textDecorationLine: 'underline' },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.5 },

  card: { borderRadius: radius.md, padding: spacing.md, gap: spacing.xs },
  cardBorder: { borderWidth: 1, borderColor: colors.border },

  field: { gap: spacing.sm },
  label: { fontSize: 15, fontWeight: '600', color: colors.text },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
  },
  inputMultiline: { minHeight: 110, textAlignVertical: 'top' },

  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: colors.muted,
    borderWidth: 1,
    borderColor: colors.muted,
  },
  chipOn: { backgroundColor: colors.sage, borderColor: colors.primary },
  chipText: { fontSize: 15, color: colors.text },
  chipTextOn: { fontWeight: '700', color: colors.primary },
  switcher: { marginBottom: spacing.xs },

  empty: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xl, paddingHorizontal: spacing.md },
  emptyEmoji: { fontSize: 48 },

  progressTrack: { height: 10, borderRadius: 5, backgroundColor: 'rgba(44, 69, 54, 0.15)', overflow: 'hidden' },
  progressFill: { height: 10, borderRadius: 5, backgroundColor: colors.primary },
});
