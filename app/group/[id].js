import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  StyleSheet,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  useStore,
  actions,
  sendMessageAction,
  groupLocation,
} from '../../src/store/store';
import { moderateMessage, promptForIndex } from '../../src/lib/moderation';
import { distanceKm, formatDistance } from '../../src/lib/geo';
import { interestLabel } from '../../src/data/interests';
import { Button } from '../../src/components/ui';
import { colors, spacing, font, radius } from '../../src/theme';

const QUICK_REACTIONS = ['💛', '🎉', '👍', '😂', '🙌', '🔥'];

export default function GroupChat() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useStore();
  const listRef = useRef(null);

  const group = state.groups.find((g) => g.id === id);
  const joined = state.joined.includes(id);

  const [draft, setDraft] = useState('');
  const [notice, setNotice] = useState(null); // { type: 'error'|'warn', text }
  const [activeMsg, setActiveMsg] = useState(null); // message object for actions modal

  const allMessages = state.messages[id] || [];
  const messages = useMemo(
    () => allMessages.filter((m) => m.system || m.self || !state.blocked.includes(m.author)),
    [allMessages, state.blocked]
  );

  const km = useMemo(() => {
    if (!group || !state.location) return Infinity;
    const loc = groupLocation(group, state.location);
    return loc ? distanceKm(state.location, loc) : Infinity;
  }, [group, state.location]);

  useEffect(() => {
    if (messages.length) {
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 50);
    }
  }, [messages.length]);

  if (!group) {
    return (
      <View style={styles.missing}>
        <Stack.Screen options={{ title: 'Group' }} />
        <Text style={styles.missingText}>This group is no longer available.</Text>
        <Button title="Back to Discover" onPress={() => router.replace('/(tabs)')} />
      </View>
    );
  }

  const send = () => {
    const result = moderateMessage(draft);
    if (!result.ok) {
      setNotice({ type: 'error', text: result.reason });
      return;
    }
    dispatch(sendMessageAction(id, { text: result.cleanText, profile: state.profile }));
    setDraft('');
    setNotice(result.warning ? { type: 'warn', text: result.warning } : null);
  };

  const react = (emoji) => {
    if (!activeMsg) return;
    dispatch({ type: 'TOGGLE_REACTION', groupId: id, messageId: activeMsg.id, emoji });
    setActiveMsg(null);
  };

  const reportMsg = () => {
    if (!activeMsg) return;
    dispatch(actions.report(id, activeMsg.author, `Message: "${activeMsg.text}"`));
    setActiveMsg(null);
    setNotice({ type: 'warn', text: 'Thanks for the report. Our moderators will review it. 🛡️' });
  };

  const blockUser = () => {
    if (!activeMsg) return;
    dispatch(actions.blockUser(activeMsg.author));
    setActiveMsg(null);
    setNotice({ type: 'warn', text: `You've blocked ${activeMsg?.author}. You won't see their messages.` });
  };

  const header = (
    <View style={styles.chatHeader}>
      <Text style={styles.groupTitle}>
        {group.emoji} {group.name}
      </Text>
      <Text style={styles.groupMeta}>
        {interestLabel(group.interest)} · 👥 {group.memberCount} ·{' '}
        {isFinite(km) ? formatDistance(km) : 'nearby'}
      </Text>
      <View style={styles.safeNote}>
        <Text style={styles.safeNoteText}>
          🛡️ This is a safe space. Messages are checked for kindness. Tap any
          message to react, report, or block.
        </Text>
      </View>
      {messages.length <= 3 ? (
        <View style={styles.promptCard}>
          <Text style={styles.promptText}>💡 {promptForIndex(group.name.length)}</Text>
        </View>
      ) : null}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <Stack.Screen options={{ title: group.name }} />

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(m) => m.id}
        ListHeaderComponent={header}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => <MessageRow message={item} onPress={() => !item.system && setActiveMsg(item)} />}
      />

      {notice ? (
        <Pressable
          onPress={() => setNotice(null)}
          style={[
            styles.notice,
            notice.type === 'error' ? styles.noticeError : styles.noticeWarn,
          ]}
        >
          <Text style={styles.noticeText}>{notice.text}</Text>
        </Pressable>
      ) : null}

      {joined ? (
        <View style={[styles.inputBar, { paddingBottom: insets.bottom + spacing.sm }]}>
          <TextInput
            value={draft}
            onChangeText={(t) => {
              setDraft(t);
              if (notice?.type === 'error') setNotice(null);
            }}
            placeholder="Share something kind…"
            placeholderTextColor={colors.textFaint}
            style={styles.input}
            multiline
            onSubmitEditing={send}
          />
          <Pressable
            style={[styles.sendBtn, !draft.trim() && { opacity: 0.4 }]}
            onPress={send}
            disabled={!draft.trim()}
          >
            <Text style={styles.sendText}>Send</Text>
          </Pressable>
        </View>
      ) : (
        <View style={[styles.joinBar, { paddingBottom: insets.bottom + spacing.sm }]}>
          <Text style={styles.joinPrompt}>Join to chat with the group</Text>
          <Button
            title="Join party"
            onPress={() => dispatch(actions.joinGroup(id))}
            style={{ marginTop: spacing.sm }}
          />
        </View>
      )}

      {/* Message actions modal */}
      <Modal
        visible={!!activeMsg}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveMsg(null)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setActiveMsg(null)}>
          <Pressable style={styles.modalSheet}>
            <Text style={styles.modalTitle}>React</Text>
            <View style={styles.reactionRow}>
              {QUICK_REACTIONS.map((e) => (
                <Pressable key={e} style={styles.reactionBtn} onPress={() => react(e)}>
                  <Text style={{ fontSize: 26 }}>{e}</Text>
                </Pressable>
              ))}
            </View>
            {activeMsg && !activeMsg.self ? (
              <View style={{ marginTop: spacing.md }}>
                <Button title="🚩 Report message" variant="ghost" onPress={reportMsg} style={{ marginBottom: spacing.sm }} />
                <Button title={`🚫 Block ${activeMsg?.author}`} variant="danger" onPress={blockUser} />
              </View>
            ) : (
              <Text style={styles.ownNote}>This is your message.</Text>
            )}
            <Button title="Close" variant="ghost" onPress={() => setActiveMsg(null)} style={{ marginTop: spacing.md }} />
          </Pressable>
        </Pressable>
      </Modal>
    </KeyboardAvoidingView>
  );
}

function MessageRow({ message, onPress }) {
  if (message.system) {
    return (
      <View style={styles.systemRow}>
        <Text style={styles.systemText}>{message.text}</Text>
      </View>
    );
  }
  const self = message.self;
  const reactions = Object.entries(message.reactions || {}).filter(([, n]) => n > 0);
  return (
    <Pressable onPress={onPress} style={[styles.msgRow, self && { alignItems: 'flex-end' }]}>
      {!self ? (
        <Text style={styles.author}>
          {message.authorEmoji} {message.author}
        </Text>
      ) : null}
      <View style={[styles.bubble, self ? styles.bubbleSelf : styles.bubbleOther]}>
        <Text style={[styles.bubbleText, self && { color: colors.onPrimary }]}>{message.text}</Text>
      </View>
      {reactions.length ? (
        <View style={[styles.reactionsWrap, self && { justifyContent: 'flex-end' }]}>
          {reactions.map(([emoji, n]) => (
            <View key={emoji} style={styles.reactionPill}>
              <Text style={styles.reactionPillText}>
                {emoji} {n}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  list: { padding: spacing.lg, paddingBottom: spacing.xl },
  chatHeader: { marginBottom: spacing.md },
  groupTitle: { color: colors.text, fontSize: font.h2, fontWeight: '900' },
  groupMeta: { color: colors.textMuted, fontSize: font.small, marginTop: 2 },
  safeNote: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  safeNoteText: { color: colors.mint, fontSize: font.tiny, lineHeight: 17 },
  promptCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.sm,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  promptText: { color: colors.accentSoft, fontSize: font.small },
  systemRow: { alignItems: 'center', marginVertical: spacing.sm },
  systemText: {
    color: colors.textFaint,
    fontSize: font.tiny,
    fontStyle: 'italic',
    textAlign: 'center',
    paddingHorizontal: spacing.lg,
  },
  msgRow: { marginBottom: spacing.md, maxWidth: '100%' },
  author: { color: colors.textFaint, fontSize: font.tiny, marginBottom: 3, marginLeft: spacing.sm },
  bubble: {
    maxWidth: '82%',
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  bubbleOther: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  bubbleSelf: { backgroundColor: colors.primary, borderTopRightRadius: 4 },
  bubbleText: { color: colors.text, fontSize: font.body, lineHeight: 21 },
  reactionsWrap: { flexDirection: 'row', gap: 6, marginTop: 4, flexWrap: 'wrap' },
  reactionPill: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  reactionPillText: { color: colors.text, fontSize: font.tiny },
  notice: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  noticeError: { backgroundColor: '#3a1730', borderColor: colors.danger },
  noticeWarn: { backgroundColor: colors.surfaceMuted, borderColor: colors.amber },
  noticeText: { color: colors.text, fontSize: font.small },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.bgElevated,
  },
  input: {
    flex: 1,
    maxHeight: 120,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    color: colors.text,
    fontSize: font.body,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sendBtn: {
    marginLeft: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendText: { color: colors.onPrimary, fontWeight: '800' },
  joinBar: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.bgElevated,
    alignItems: 'center',
  },
  joinPrompt: { color: colors.textMuted, fontSize: font.body },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.bgElevated,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalTitle: { color: colors.text, fontSize: font.h3, fontWeight: '800', marginBottom: spacing.md },
  reactionRow: { flexDirection: 'row', justifyContent: 'space-between' },
  reactionBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  ownNote: { color: colors.textFaint, fontSize: font.small, marginTop: spacing.md, textAlign: 'center' },
  missing: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.lg },
  missingText: { color: colors.textMuted, fontSize: font.body },
});
