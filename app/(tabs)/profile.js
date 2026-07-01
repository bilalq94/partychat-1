import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useStore, actions } from '../../src/store/store';
import { INTERESTS, interestLabel } from '../../src/data/interests';
import { Card, Button, Chip, Avatar, Badge, Divider } from '../../src/components/ui';
import { colors, spacing, font, radius } from '../../src/theme';

export default function Profile() {
  const router = useRouter();
  const { state, dispatch } = useStore();
  const { profile, groups, joined, blocked, reports, location, locationGranted } = state;

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile?.name || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [interests, setInterests] = useState(profile?.interests || []);

  const hosted = groups.filter((g) => !g.isSeed && joined.includes(g.id)).length;

  const toggleInterest = (id) =>
    setInterests((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const save = () => {
    dispatch(actions.setProfile({ name: name.trim() || profile.name, bio: bio.trim(), interests }));
    setEditing(false);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card>
        <View style={styles.headerRow}>
          <Avatar emoji={profile?.emoji} size={64} ring={colors.primary} />
          <View style={{ flex: 1, marginLeft: spacing.lg }}>
            {editing ? (
              <TextInput value={name} onChangeText={setName} style={styles.nameInput} maxLength={24} />
            ) : (
              <Text style={styles.name}>{profile?.name}</Text>
            )}
            <Text style={styles.subtle}>Member of the PartyChat community</Text>
          </View>
        </View>

        {editing ? (
          <TextInput
            value={bio}
            onChangeText={setBio}
            placeholder="Add a short bio"
            placeholderTextColor={colors.textFaint}
            style={styles.bioInput}
            multiline
            maxLength={140}
          />
        ) : profile?.bio ? (
          <Text style={styles.bio}>{profile.bio}</Text>
        ) : null}

        <View style={styles.stats}>
          <Stat label="Joined" value={joined.length} />
          <Stat label="Hosting" value={hosted} />
          <Stat label="Interests" value={(profile?.interests || []).length} />
        </View>
      </Card>

      <Text style={styles.sectionTitle}>Interests</Text>
      <View style={styles.chipWrap}>
        {editing
          ? INTERESTS.map((it) => (
              <Chip
                key={it.id}
                label={it.label}
                emoji={it.emoji}
                small
                selected={interests.includes(it.id)}
                onPress={() => toggleInterest(it.id)}
              />
            ))
          : (profile?.interests || []).map((id) => <Chip key={id} label={interestLabel(id)} small selected />)}
      </View>

      {editing ? (
        <View style={styles.editActions}>
          <Button title="Cancel" variant="ghost" style={{ flex: 1, marginRight: spacing.sm }} onPress={() => setEditing(false)} />
          <Button title="Save" style={{ flex: 1 }} onPress={save} />
        </View>
      ) : (
        <Button title="Edit profile" variant="ghost" style={{ marginTop: spacing.md }} onPress={() => setEditing(true)} />
      )}

      <Text style={styles.sectionTitle}>Location</Text>
      <Card>
        <Text style={styles.rowText}>
          {locationGranted && !location?.isFallback
            ? '📍 Precise location enabled'
            : '📍 Using approximate location'}
        </Text>
        <Text style={styles.subtle}>
          We only ever use rough distance to match you with nearby groups. Your
          exact coordinates never leave your device.
        </Text>
      </Card>

      <Text style={styles.sectionTitle}>Safety</Text>
      <Card>
        <Pressable style={styles.row} onPress={() => router.push('/guidelines')}>
          <Text style={styles.rowText}>🛡️ Community guidelines</Text>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
        <Divider />
        <View style={styles.row}>
          <Text style={styles.rowText}>🚩 Reports you've filed</Text>
          <Badge text={String(reports.length)} color={colors.amber} />
        </View>
        <Divider />
        <Text style={[styles.rowText, { marginBottom: spacing.sm }]}>🚫 Blocked members</Text>
        {blocked.length === 0 ? (
          <Text style={styles.subtle}>You haven't blocked anyone.</Text>
        ) : (
          blocked.map((n) => (
            <View key={n} style={styles.blockedRow}>
              <Text style={styles.rowText}>{n}</Text>
              <Pressable onPress={() => dispatch(actions.unblockUser(n))}>
                <Text style={styles.unblock}>Unblock</Text>
              </Pressable>
            </View>
          ))
        )}
      </Card>

      <Button
        title="Reset app data"
        variant="danger"
        style={{ marginTop: spacing.xl }}
        onPress={() => {
          dispatch(actions.reset());
          router.replace('/onboarding');
        }}
      />
      <Text style={styles.footerNote}>
        PartyChat · built for safe, positive socialization 💛
      </Text>
    </ScrollView>
  );
}

function Stat({ label, value }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingBottom: 60 },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  name: { color: colors.text, fontSize: font.h2, fontWeight: '900' },
  nameInput: {
    color: colors.text,
    fontSize: font.h3,
    fontWeight: '800',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: 4,
  },
  subtle: { color: colors.textFaint, fontSize: font.small, marginTop: 2, lineHeight: 18 },
  bio: { color: colors.textMuted, fontSize: font.body, marginTop: spacing.md, lineHeight: 21 },
  bioInput: {
    color: colors.text,
    fontSize: font.body,
    marginTop: spacing.md,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    padding: spacing.md,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  stats: { flexDirection: 'row', marginTop: spacing.lg, gap: spacing.xl },
  stat: { alignItems: 'flex-start' },
  statValue: { color: colors.primary, fontSize: font.h2, fontWeight: '900' },
  statLabel: { color: colors.textMuted, fontSize: font.small },
  sectionTitle: {
    color: colors.text,
    fontSize: font.h3,
    fontWeight: '800',
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  editActions: { flexDirection: 'row', marginTop: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.xs },
  rowText: { color: colors.text, fontSize: font.body },
  chevron: { color: colors.textFaint, fontSize: 24 },
  blockedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  unblock: { color: colors.accentSoft, fontSize: font.small, fontWeight: '700' },
  footerNote: { color: colors.textFaint, fontSize: font.small, textAlign: 'center', marginTop: spacing.xl },
});
