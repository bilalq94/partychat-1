import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Card, Avatar, Badge, Button } from './ui';
import { interestLabel } from '../data/interests';
import { colors, spacing, font } from '../theme';

export default function GroupCard({ group, distanceLabel, joined, matched, onOpen, onJoin }) {
  return (
    <Card onPress={onOpen} style={{ marginBottom: spacing.md }}>
      <View style={styles.header}>
        <Avatar emoji={group.emoji} size={48} ring={colors.accent} />
        <View style={{ flex: 1, marginLeft: spacing.md }}>
          <View style={styles.titleRow}>
            <Text style={styles.name} numberOfLines={1}>
              {group.name}
            </Text>
          </View>
          <Text style={styles.meta} numberOfLines={1}>
            {interestLabel(group.interest)}
          </Text>
        </View>
      </View>

      <Text style={styles.desc} numberOfLines={2}>
        {group.description}
      </Text>

      <View style={styles.badges}>
        {distanceLabel ? <Badge text={`📍 ${distanceLabel}`} color={colors.accentSoft} /> : null}
        <Badge text={`👥 ${group.memberCount}`} color={colors.textMuted} />
        {matched ? <Badge text="✨ Matches your vibe" color={colors.mint} /> : null}
        {group.isSeed ? null : <Badge text="🆕 New" color={colors.amber} />}
      </View>

      <View style={styles.footer}>
        <Text style={styles.host}>
          {group.hostEmoji} Hosted by {group.hostName}
        </Text>
        {joined ? (
          <Badge text="✓ Joined" color={colors.mint} />
        ) : (
          <Button title="Join" variant="accent" style={styles.joinBtn} onPress={onJoin} />
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center' },
  name: { color: colors.text, fontSize: font.h3, fontWeight: '800', flexShrink: 1 },
  meta: { color: colors.textMuted, fontSize: font.small, marginTop: 2 },
  desc: { color: colors.textMuted, fontSize: font.body, lineHeight: 20, marginTop: spacing.md },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.md },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
  },
  host: { color: colors.textFaint, fontSize: font.small, flex: 1 },
  joinBtn: { height: 38, paddingHorizontal: spacing.lg },
});
