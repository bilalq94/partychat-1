import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SEED_GROUPS } from '../data/seed';
import { offsetPoint } from '../lib/geo';

const STORAGE_KEY = 'partychat/state/v1';

// ---- helpers -------------------------------------------------------------

function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

// Build the initial chat log for a group from its seed messages (if any).
function seedMessagesFor(group) {
  if (!group.seedMessages) return [];
  const base = Date.now() - group.seedMessages.length * 3600 * 1000;
  return group.seedMessages.map((m, i) => ({
    id: `${group.id}-seed-${i}`,
    author: m.author,
    authorEmoji: m.authorEmoji,
    text: m.text,
    ts: base + i * 3600 * 1000,
    self: false,
    reactions: {},
  }));
}

// Turn seed templates into live group records.
function buildSeedGroups() {
  return SEED_GROUPS.map((g) => ({
    id: g.id,
    name: g.name,
    emoji: g.emoji,
    interest: g.interest,
    description: g.description,
    hostName: g.hostName,
    hostEmoji: g.hostEmoji,
    anchorIndex: g.anchorIndex, // seeds float near the user
    latitude: null,
    longitude: null,
    memberCount: g.memberCount,
    isSeed: true,
    createdAt: Date.now(),
  }));
}

function buildSeedMessages() {
  const map = {};
  SEED_GROUPS.forEach((g) => {
    map[g.id] = seedMessagesFor(g);
  });
  return map;
}

const initialState = {
  hydrated: false,
  profile: null, // { name, emoji, bio, interests: [], acceptedGuidelines }
  location: null, // { latitude, longitude, isFallback }
  locationGranted: false,
  groups: buildSeedGroups(),
  messages: buildSeedMessages(),
  joined: [], // group ids
  blocked: [], // author names blocked by the user
  reports: [], // { id, groupId, target, reason, ts }
};

// ---- reducer -------------------------------------------------------------

function reducer(state, action) {
  switch (action.type) {
    case 'HYDRATE':
      return { ...state, ...action.payload, hydrated: true };

    case 'HYDRATE_EMPTY':
      return { ...state, hydrated: true };

    case 'SET_PROFILE':
      return { ...state, profile: { ...state.profile, ...action.profile } };

    case 'SET_LOCATION':
      return {
        ...state,
        location: action.location,
        locationGranted: action.granted,
      };

    case 'CREATE_GROUP': {
      const group = action.group;
      return {
        ...state,
        groups: [group, ...state.groups],
        joined: [...state.joined, group.id],
        messages: {
          ...state.messages,
          [group.id]: [
            {
              id: uid('msg'),
              system: true,
              text: `${group.hostName} created the group. Say hello and keep it kind 💛`,
              ts: Date.now(),
            },
          ],
        },
      };
    }

    case 'JOIN_GROUP':
      if (state.joined.includes(action.groupId)) return state;
      return { ...state, joined: [...state.joined, action.groupId] };

    case 'LEAVE_GROUP':
      return { ...state, joined: state.joined.filter((id) => id !== action.groupId) };

    case 'SEND_MESSAGE': {
      const list = state.messages[action.groupId] || [];
      return {
        ...state,
        messages: {
          ...state.messages,
          [action.groupId]: [...list, action.message],
        },
      };
    }

    case 'TOGGLE_REACTION': {
      const { groupId, messageId, emoji } = action;
      const list = state.messages[groupId] || [];
      return {
        ...state,
        messages: {
          ...state.messages,
          [groupId]: list.map((m) => {
            if (m.id !== messageId) return m;
            const reactions = { ...(m.reactions || {}) };
            const mine = new Set(m.myReactions || []);
            if (mine.has(emoji)) {
              mine.delete(emoji);
              reactions[emoji] = Math.max(0, (reactions[emoji] || 1) - 1);
              if (reactions[emoji] === 0) delete reactions[emoji];
            } else {
              mine.add(emoji);
              reactions[emoji] = (reactions[emoji] || 0) + 1;
            }
            return { ...m, reactions, myReactions: [...mine] };
          }),
        },
      };
    }

    case 'BLOCK_USER':
      if (state.blocked.includes(action.name)) return state;
      return { ...state, blocked: [...state.blocked, action.name] };

    case 'UNBLOCK_USER':
      return { ...state, blocked: state.blocked.filter((n) => n !== action.name) };

    case 'REPORT': {
      const report = {
        id: uid('report'),
        groupId: action.groupId,
        target: action.target,
        reason: action.reason,
        ts: Date.now(),
      };
      return { ...state, reports: [report, ...state.reports] };
    }

    case 'RESET':
      return { ...initialState, groups: buildSeedGroups(), messages: buildSeedMessages(), hydrated: true };

    default:
      return state;
  }
}

// Only a subset of state is persisted. Seed message logs are large and can be
// rebuilt, but user-sent messages must survive, so we persist the whole message
// map (it stays small for a local demo).
function persistable(state) {
  return {
    profile: state.profile,
    location: state.location,
    locationGranted: state.locationGranted,
    groups: state.groups,
    messages: state.messages,
    joined: state.joined,
    blocked: state.blocked,
    reports: state.reports,
  };
}

// ---- context -------------------------------------------------------------

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Hydrate once on mount.
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!active) return;
        if (raw) {
          const saved = JSON.parse(raw);
          dispatch({ type: 'HYDRATE', payload: saved });
        } else {
          dispatch({ type: 'HYDRATE_EMPTY' });
        }
      } catch (e) {
        dispatch({ type: 'HYDRATE_EMPTY' });
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Persist on every change once hydrated.
  useEffect(() => {
    if (!state.hydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(persistable(state))).catch(() => {});
  }, [state]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}

// ---- action creators (thin wrappers) ------------------------------------

export const actions = {
  setProfile: (profile) => ({ type: 'SET_PROFILE', profile }),
  setLocation: (location, granted) => ({ type: 'SET_LOCATION', location, granted }),
  joinGroup: (groupId) => ({ type: 'JOIN_GROUP', groupId }),
  leaveGroup: (groupId) => ({ type: 'LEAVE_GROUP', groupId }),
  blockUser: (name) => ({ type: 'BLOCK_USER', name }),
  unblockUser: (name) => ({ type: 'UNBLOCK_USER', name }),
  report: (groupId, target, reason) => ({ type: 'REPORT', groupId, target, reason }),
  reset: () => ({ type: 'RESET' }),
};

export function createGroupAction({ name, emoji, interest, description, location, profile }) {
  const group = {
    id: uid('grp'),
    name,
    emoji,
    interest,
    description,
    hostName: profile?.name || 'You',
    hostEmoji: profile?.emoji || '🎉',
    anchorIndex: null,
    latitude: location?.latitude ?? null,
    longitude: location?.longitude ?? null,
    memberCount: 1,
    isSeed: false,
    createdAt: Date.now(),
  };
  return { type: 'CREATE_GROUP', group };
}

export function sendMessageAction(groupId, { text, profile }) {
  const message = {
    id: uid('msg'),
    author: profile?.name || 'You',
    authorEmoji: profile?.emoji || '🎉',
    text,
    ts: Date.now(),
    self: true,
    reactions: {},
    myReactions: [],
  };
  return { type: 'SEND_MESSAGE', groupId, message };
}

// Resolve a group's coordinates: pinned groups use their own; seed groups float
// near the user via a stable golden-angle offset.
export function groupLocation(group, userLocation) {
  if (group.latitude != null && group.longitude != null) {
    return { latitude: group.latitude, longitude: group.longitude };
  }
  if (userLocation && group.anchorIndex != null) {
    return offsetPoint(userLocation, group.anchorIndex);
  }
  return null;
}
