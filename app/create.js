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
import { useStore, createGroupAction } from '../src/store/store';
import { INTERESTS } from '../src/data/interests';
import { Button, Chip } from '../src/components/ui';
import { colors, spacing, font, radius } from '../src/theme';

const GROUP_EMOJIS = ['🎉', '🎧', '🎲', '🍜', '🥾', '🎮', '☕', '🎨', '📚', '🏋️', '💃', '🎬', '🐾', '🍳', '🌮', '🎤'];

export default function CreateGroup() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useStore();

  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('🎉');
  const [interest, setInterest] = useState(state.profile?.interests?.[0] || null);
  const [description, setDescription] = useState('');

  const valid = name.trim().length >= 3 && interest && description.trim().length >= 10;

  const create = () => {
    if (!valid) return;
    const action = createGroupAction({
      name: name.trim(),
      emoji,
      interest,
      description: description.trim(),
      location: state.location,
      profile: state.profile,
    });
    dispatch(action);
    router.replace(`/group/${action.group.id}`);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[styles.container, { paddingBottom: insets.bottom + 100 }]}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.intro}>
          Create an interest-based group pinned to your current location. Nearby
          people who share the interest will discover it.
        </Text>

        <Text style={styles.label}>Group icon</Text>
        <View style={styles.emojiRow}>
          {GROUP_EMOJIS.map((e) => (
            <Pressable
              key={e}
              onPress={() => setEmoji(e)}
              style={[styles.emojiChip, emoji === e && styles.emojiChipActive]}
            >
              <Text style={{ fontSize: 22 }}>{e}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Group name</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="e.g. Tuesday Taco Club"
          placeholderTextColor={colors.textFaint}
          style={styles.input}
          maxLength={40}
        />

        <Text style={styles.label}>Interest</Text>
        <View style={styles.chipWrap}>
          {INTERESTS.map((it) => (
            <Chip
              key={it.id}
              label={it.label}
              emoji={it.emoji}
              small
              selected={interest === it.id}
              onPress={() => setInterest(it.id)}
            />
          ))}
        </View>

        <Text style={styles.label}>Describe the vibe</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="What's this group about? Who's it for?"
          placeholderTextColor={colors.textFaint}
          style={[styles.input, { height: 96, textAlignVertical: 'top' }]}
          multiline
          maxLength={200}
        />

        <View style={styles.locNote}>
          <Text style={styles.locNoteText}>
            📍 {state.locationGranted && !state.location?.isFallback
              ? 'This group will be pinned to your current location.'
              : 'Location is approximate — the group will be pinned near your area.'}
          </Text>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        <Button
          title="🎉 Create party"
          disabled={!valid}
          onPress={create}
        />
        {!valid ? (
          <Text style={styles.hint}>
            Add a name (3+ chars), an interest, and a short description (10+ chars).
          </Text>
        ) : null}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.xl },
  intro: { color: colors.textMuted, fontSize: font.body, lineHeight: 21, marginBottom: spacing.md },
  label: {
    color: colors.textMuted,
    fontSize: font.small,
    fontWeight: '700',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  emojiRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  emojiChip: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  emojiChipActive: { borderColor: colors.primary, backgroundColor: colors.surfaceMuted },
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
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  locNote: {
    marginTop: spacing.lg,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  locNoteText: { color: colors.textMuted, fontSize: font.small, lineHeight: 19 },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    backgroundColor: colors.bg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  hint: { color: colors.textFaint, fontSize: font.tiny, textAlign: 'center', marginTop: spacing.sm },
});
