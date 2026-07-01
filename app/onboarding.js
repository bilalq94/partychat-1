import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore, actions } from '../src/store/store';
import { requestLocation } from '../src/lib/geo';
import { INTERESTS } from '../src/data/interests';
import { COMMUNITY_GUIDELINES } from '../src/lib/moderation';
import { Button, Chip, Avatar } from '../src/components/ui';
import { colors, spacing, font, radius } from '../src/theme';

const AVATARS = ['🎉', '🦩', '🦊', '🦉', '🐝', '🌸', '🦋', '🐨', '🦌', '🐺', '🦚', '🐻', '🐧', '🦄', '🌈', '⭐'];

export default function Onboarding() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { dispatch } = useStore();

  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('🎉');
  const [bio, setBio] = useState('');
  const [selected, setSelected] = useState([]);
  const [busy, setBusy] = useState(false);

  const toggleInterest = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const canContinue =
    (step === 0 && name.trim().length >= 2) ||
    (step === 1 && selected.length >= 1) ||
    step === 2;

  const finish = async () => {
    setBusy(true);
    dispatch(
      actions.setProfile({
        name: name.trim(),
        emoji,
        bio: bio.trim(),
        interests: selected,
        acceptedGuidelines: true,
      })
    );
    const { location, granted } = await requestLocation();
    dispatch(actions.setLocation(location, granted));
    setBusy(false);
    router.replace('/(tabs)');
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + 100 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.brand}>🎉 PartyChat</Text>
        <StepDots step={step} total={3} />

        {step === 0 && (
          <View>
            <Text style={styles.title}>Let's set up your vibe</Text>
            <Text style={styles.subtitle}>
              This is how neighbours will see you in groups.
            </Text>

            <Text style={styles.label}>Pick an avatar</Text>
            <View style={styles.avatarRow}>
              {AVATARS.map((a) => (
                <Pressable key={a} onPress={() => setEmoji(a)}>
                  <Avatar emoji={a} size={44} ring={emoji === a ? colors.primary : colors.border} />
                </Pressable>
              ))}
            </View>

            <Text style={styles.label}>Display name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Alex"
              placeholderTextColor={colors.textFaint}
              style={styles.input}
              maxLength={24}
            />

            <Text style={styles.label}>Short bio (optional)</Text>
            <TextInput
              value={bio}
              onChangeText={setBio}
              placeholder="Say hi — what are you into?"
              placeholderTextColor={colors.textFaint}
              style={[styles.input, { height: 76, textAlignVertical: 'top' }]}
              multiline
              maxLength={140}
            />
          </View>
        )}

        {step === 1 && (
          <View>
            <Text style={styles.title}>What are you into?</Text>
            <Text style={styles.subtitle}>
              We'll surface nearby groups that match. Pick at least one.
            </Text>
            <View style={styles.chipWrap}>
              {INTERESTS.map((it) => (
                <Chip
                  key={it.id}
                  label={it.label}
                  emoji={it.emoji}
                  selected={selected.includes(it.id)}
                  onPress={() => toggleInterest(it.id)}
                />
              ))}
            </View>
          </View>
        )}

        {step === 2 && (
          <View>
            <Text style={styles.title}>Our community promise</Text>
            <Text style={styles.subtitle}>
              PartyChat is built for safe, positive socialization. By joining you
              agree to:
            </Text>
            <View style={{ marginTop: spacing.md }}>
              {COMMUNITY_GUIDELINES.map((g, i) => (
                <View key={i} style={styles.guideRow}>
                  <Text style={styles.guideEmoji}>{g.emoji}</Text>
                  <Text style={styles.guideText}>{g.text}</Text>
                </View>
              ))}
            </View>
            <View style={styles.locNote}>
              <Text style={styles.locNoteText}>
                📍 Next we'll ask for your location so we can show groups near
                you. Your exact position is never shared — only rough distance.
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        {step > 0 && (
          <Button
            title="Back"
            variant="ghost"
            style={{ flex: 1, marginRight: spacing.sm }}
            onPress={() => setStep((s) => s - 1)}
          />
        )}
        <Button
          title={step === 2 ? 'Agree & Enter' : 'Continue'}
          loading={busy}
          disabled={!canContinue}
          style={{ flex: 2 }}
          onPress={() => (step === 2 ? finish() : setStep((s) => s + 1))}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

function StepDots({ step, total }) {
  return (
    <View style={styles.dots}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={[styles.dot, i === step && styles.dotActive, i < step && styles.dotDone]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: spacing.xl },
  brand: {
    color: colors.text,
    fontSize: font.h2,
    fontWeight: '900',
    textAlign: 'center',
  },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginVertical: spacing.lg },
  dot: { width: 24, height: 6, borderRadius: 3, backgroundColor: colors.surfaceMuted },
  dotActive: { backgroundColor: colors.primary },
  dotDone: { backgroundColor: colors.accent },
  title: { color: colors.text, fontSize: font.h1, fontWeight: '900', marginBottom: spacing.xs },
  subtitle: { color: colors.textMuted, fontSize: font.body, marginBottom: spacing.lg, lineHeight: 21 },
  label: {
    color: colors.textMuted,
    fontSize: font.small,
    fontWeight: '700',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  avatarRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    color: colors.text,
    fontSize: font.body,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: spacing.md },
  guideRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: spacing.md },
  guideEmoji: { fontSize: 22, marginRight: spacing.md },
  guideText: { color: colors.text, fontSize: font.body, flex: 1, lineHeight: 21 },
  locNote: {
    marginTop: spacing.lg,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  locNoteText: { color: colors.textMuted, fontSize: font.small, lineHeight: 20 },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    backgroundColor: colors.bg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
