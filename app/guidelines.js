import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { COMMUNITY_GUIDELINES } from '../src/lib/moderation';
import { Card, Button } from '../src/components/ui';
import { colors, spacing, font } from '../src/theme';

export default function Guidelines() {
  const router = useRouter();
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>How we keep PartyChat safe & kind</Text>
      <Text style={styles.intro}>
        Every member agrees to these when they join. They're what make this a
        place for genuine, positive connection.
      </Text>

      <Card>
        {COMMUNITY_GUIDELINES.map((g, i) => (
          <View key={i} style={styles.row}>
            <Text style={styles.emoji}>{g.emoji}</Text>
            <Text style={styles.text}>{g.text}</Text>
          </View>
        ))}
      </Card>

      <Text style={styles.subhead}>Automatic protections</Text>
      <Card>
        <Text style={styles.text}>• Messages are checked for harmful language before they're posted.</Text>
        <Text style={styles.text}>• Mild profanity is automatically masked.</Text>
        <Text style={styles.text}>• Sharing phone numbers or emails triggers a safety reminder.</Text>
        <Text style={styles.text}>• You can report or block anyone from any message, instantly.</Text>
        <Text style={styles.text}>• Only rough distance is ever shown — never your exact location.</Text>
      </Card>

      <Button title="Got it" style={{ marginTop: spacing.xl }} onPress={() => router.back()} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingBottom: 40 },
  title: { color: colors.text, fontSize: font.h2, fontWeight: '900' },
  intro: { color: colors.textMuted, fontSize: font.body, lineHeight: 21, marginVertical: spacing.md },
  row: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: spacing.md },
  emoji: { fontSize: 22, marginRight: spacing.md },
  text: { color: colors.text, fontSize: font.body, flex: 1, lineHeight: 22, marginBottom: 4 },
  subhead: { color: colors.text, fontSize: font.h3, fontWeight: '800', marginTop: spacing.xl, marginBottom: spacing.md },
});
