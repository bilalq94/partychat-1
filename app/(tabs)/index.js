import React, { useMemo, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useStore, actions, groupLocation } from '../../src/store/store';
import { distanceKm, formatDistance, requestLocation } from '../../src/lib/geo';
import { INTERESTS } from '../../src/data/interests';
import { Chip } from '../../src/components/ui';
import GroupCard from '../../src/components/GroupCard';
import { colors, spacing, font, radius } from '../../src/theme';

const RADII = [
  { label: 'Within 2 km', value: 2 },
  { label: 'Within 5 km', value: 5 },
  { label: 'Within 25 km', value: 25 },
  { label: 'Any distance', value: Infinity },
];

export default function Discover() {
  const router = useRouter();
  const { state, dispatch } = useStore();
  const { profile, location, locationGranted, groups, joined } = state;

  const [interestFilter, setInterestFilter] = useState(null); // null = my interests
  const [radiusIdx, setRadiusIdx] = useState(2);
  const [refreshing, setRefreshing] = useState(false);

  const myInterests = profile?.interests || [];
  const radius = RADII[radiusIdx].value;

  const enriched = useMemo(() => {
    return groups
      .map((g) => {
        const loc = groupLocation(g, location);
        const km = location && loc ? distanceKm(location, loc) : Infinity;
        return { group: g, km };
      })
      .filter(({ group, km }) => {
        if (interestFilter && group.interest !== interestFilter) return false;
        if (!interestFilter && myInterests.length && !myInterests.includes(group.interest)) {
          // On the default view, prioritise the user's interests but still show
          // everything else below — handled by sort, so don't filter out here.
        }
        return km <= radius;
      })
      .sort((a, b) => {
        // Matches-your-vibe first, then by distance.
        const am = myInterests.includes(a.group.interest) ? 0 : 1;
        const bm = myInterests.includes(b.group.interest) ? 0 : 1;
        if (am !== bm) return am - bm;
        return a.km - b.km;
      });
  }, [groups, location, interestFilter, radius, myInterests]);

  const refreshLocation = useCallback(async () => {
    setRefreshing(true);
    const { location: loc, granted } = await requestLocation();
    dispatch(actions.setLocation(loc, granted));
    setRefreshing(false);
  }, [dispatch]);

  const header = (
    <View>
      <Text style={styles.hello}>
        Hey {profile?.emoji} {profile?.name}!
      </Text>
      <Text style={styles.tagline}>Find your people, nearby.</Text>

      {location?.isFallback || !locationGranted ? (
        <Pressable style={styles.locBanner} onPress={refreshLocation}>
          {refreshing ? (
            <ActivityIndicator color={colors.amber} />
          ) : (
            <Text style={styles.locBannerText}>
              📍 Using an approximate location. Tap to enable precise location for
              better matches.
            </Text>
          )}
        </Pressable>
      ) : (
        <View style={styles.locOk}>
          <Text style={styles.locOkText}>
            📍 Showing groups near you · rough location only
          </Text>
          <Pressable onPress={refreshLocation}>
            <Text style={styles.refresh}>{refreshing ? '…' : 'Refresh'}</Text>
          </Pressable>
        </View>
      )}

      <Text style={styles.sectionLabel}>Interest</Text>
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={[{ id: null, label: 'My vibes', emoji: '✨' }, ...INTERESTS]}
        keyExtractor={(it) => String(it.id)}
        contentContainerStyle={{ gap: 8, paddingRight: spacing.xl }}
        renderItem={({ item }) => (
          <Chip
            label={item.label}
            emoji={item.emoji}
            small
            selected={interestFilter === item.id}
            onPress={() => setInterestFilter(item.id)}
          />
        )}
      />

      <Text style={styles.sectionLabel}>Distance</Text>
      <View style={styles.radiusRow}>
        {RADII.map((r, i) => (
          <Chip
            key={r.label}
            label={r.label}
            small
            selected={radiusIdx === i}
            onPress={() => setRadiusIdx(i)}
          />
        ))}
      </View>

      <Text style={styles.resultCount}>
        {enriched.length} {enriched.length === 1 ? 'group' : 'groups'} found
      </Text>
    </View>
  );

  return (
    <View style={styles.screen}>
      <FlatList
        data={enriched}
        keyExtractor={({ group }) => group.id}
        ListHeaderComponent={header}
        contentContainerStyle={styles.list}
        onRefresh={refreshLocation}
        refreshing={refreshing}
        renderItem={({ item }) => (
          <GroupCard
            group={item.group}
            distanceLabel={formatDistance(item.km)}
            joined={joined.includes(item.group.id)}
            matched={myInterests.includes(item.group.interest)}
            onOpen={() => router.push(`/group/${item.group.id}`)}
            onJoin={() => {
              dispatch(actions.joinGroup(item.group.id));
              router.push(`/group/${item.group.id}`);
            }}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🔭</Text>
            <Text style={styles.emptyTitle}>No groups in range</Text>
            <Text style={styles.emptyText}>
              Try widening the distance, changing the interest, or start your own
              party below.
            </Text>
          </View>
        }
      />

      <Pressable style={styles.fab} onPress={() => router.push('/create')}>
        <Text style={styles.fabText}>＋ Start a Party</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  list: { padding: spacing.lg, paddingBottom: 120 },
  hello: { color: colors.text, fontSize: font.h1, fontWeight: '900' },
  tagline: { color: colors.textMuted, fontSize: font.body, marginTop: 2, marginBottom: spacing.lg },
  locBanner: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.amber,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  locBannerText: { color: colors.amber, fontSize: font.small, lineHeight: 19 },
  locOk: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  locOkText: { color: colors.mint, fontSize: font.small },
  refresh: { color: colors.accentSoft, fontSize: font.small, fontWeight: '700' },
  sectionLabel: {
    color: colors.textMuted,
    fontSize: font.small,
    fontWeight: '700',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  radiusRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  resultCount: {
    color: colors.textFaint,
    fontSize: font.small,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  empty: { alignItems: 'center', paddingVertical: spacing.xxl },
  emptyEmoji: { fontSize: 48 },
  emptyTitle: { color: colors.text, fontSize: font.h3, fontWeight: '800', marginTop: spacing.md },
  emptyText: {
    color: colors.textMuted,
    fontSize: font.body,
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: 21,
    paddingHorizontal: spacing.xl,
  },
  fab: {
    position: 'absolute',
    bottom: spacing.xl,
    alignSelf: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 6,
  },
  fabText: { color: colors.onPrimary, fontWeight: '800', fontSize: font.body },
});
