import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { Redirect } from 'expo-router';
import { useStore } from '../src/store/store';
import { colors, font, spacing } from '../src/theme';

export default function Index() {
  const { state } = useStore();

  if (!state.hydrated) {
    return (
      <View style={styles.center}>
        <Text style={styles.logo}>🎉</Text>
        <Text style={styles.title}>PartyChat</Text>
        <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.lg }} />
      </View>
    );
  }

  const onboarded = state.profile && state.profile.acceptedGuidelines;
  return <Redirect href={onboarded ? '/(tabs)' : '/onboarding'} />;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  logo: { fontSize: 64 },
  title: {
    color: colors.text,
    fontSize: font.h1,
    fontWeight: '900',
    marginTop: spacing.md,
    letterSpacing: 0.5,
  },
});
