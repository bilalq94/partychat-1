import React, { useMemo } from 'react';
import { View, Text, FlatList, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useStore, actions, groupLocation } from '../../src/store/store';
import { distanceKm, formatDistance } from '../../src/lib/geo';
import GroupCard from '../../src/components/GroupCard';
import { Button } from '../../src/components/ui';
import { colors, spacing, font, radius } from '../../src/theme';

export default function MyParties() {
  const router = useRouter();
  const { state, dispatch } = useStore();
  const { groups, joined, location, profile, messages } = state;

  const myGroups = useMemo(() => {
    return groups
      .filter((g) => joined.includes(g.id))
      .map((g) => {
        const loc = groupLocation(g, location);
        const km = location && loc ? distanceKm(location, loc) : Infinity;
        const log = messages[g.id] || [];
        const last = log[log.length - 1];
        return { group: g, km, last };
      })
      .sort((a, b) => (b.last?.ts || 0) - (a.last?.ts || 0));
  }, [groups, joined, location, messages]);

  return (
    <View style={styles.screen}>
      <FlatList
        data={myGroups}
        keyExtractor={({ group }) => group.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View>
            <GroupCard
              group={item.group}
              distanceLabel={formatDistance(item.km)}
              joined
              matched={(profile?.interests || []).includes(item.group.interest)}
              onOpen={() => router.push(`/group/${item.group.id}`)}
            />
            {item.last ? (
              <Text style={styles.preview} numberOfLines={1}>
                {item.last.system
                  ? `· ${item.last.text}`
                  : `${item.last.authorEmoji || '💬'} ${item.last.author}: ${item.last.text}`}
              </Text>
            ) : null}
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🎊</Text>
            <Text style={styles.emptyTitle}>You haven't joined a party yet</Text>
            <Text style={styles.emptyText}>
              Head to Discover to find interest-based groups near you, or start
              your own.
            </Text>
            <Button
              title="Discover groups"
              variant="accent"
              style={{ marginTop: spacing.lg }}
              onPress={() => router.push('/(tabs)')}
            />
            <Button
              title="＋ Start a Party"
              variant="ghost"
              style={{ marginTop: spacing.sm }}
              onPress={() => router.push('/create')}
            />
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  list: { padding: spacing.lg, paddingBottom: 40 },
  preview: {
    color: colors.textFaint,
    fontSize: font.small,
    marginTop: -spacing.sm + 2,
    marginBottom: spacing.lg,
    marginLeft: spacing.sm,
  },
  empty: { alignItems: 'center', paddingVertical: spacing.xxl, paddingHorizontal: spacing.xl },
  emptyEmoji: { fontSize: 48 },
  emptyTitle: {
    color: colors.text,
    fontSize: font.h3,
    fontWeight: '800',
    marginTop: spacing.md,
    textAlign: 'center',
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: font.body,
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: 21,
  },
});
