// Lightweight, on-device content moderation for safe chat. This is intentionally
// simple and transparent (no network calls, no ML) — it catches obvious abuse,
// masks mild profanity, and nudges toward positive socialization. A production
// build would layer a real moderation service on top of this.

// Words that will cause a message to be blocked outright (slurs / hate / threats).
// Kept deliberately short and non-exhaustive; matched on word boundaries.
const BLOCKED = [
  'kill yourself',
  'kys',
  'go die',
  'hate you',
  'worthless',
];

// Mild profanity that gets masked (e.g. "d***") rather than blocked.
const MASKED = ['damn', 'hell', 'crap', 'stupid', 'idiot', 'shut up'];

// Personal-info patterns we warn about, to keep the community safe from
// oversharing (phone numbers, emails). We warn, we don't block.
const EMAIL_RE = /\b[\w.+-]+@[\w-]+\.[\w.-]+\b/;
const PHONE_RE = /\b(?:\+?\d[\s-]?){7,}\b/;

function normalize(text) {
  return text.toLowerCase().replace(/\s+/g, ' ').trim();
}

function maskWord(word) {
  if (word.length <= 2) return word[0] + '*';
  return word[0] + '*'.repeat(word.length - 1);
}

// Returns { ok, reason, cleanText, warning }
//  - ok:false + reason  -> message rejected, show reason
//  - ok:true + cleanText -> message allowed (possibly masked)
//  - warning -> allowed but show a gentle caution
export function moderateMessage(rawText) {
  const text = (rawText || '').trim();
  if (!text) {
    return { ok: false, reason: 'Say something kind to get started ✨' };
  }
  if (text.length > 1000) {
    return { ok: false, reason: 'That message is a bit too long (max 1000 characters).' };
  }

  const norm = normalize(text);

  for (const phrase of BLOCKED) {
    if (norm.includes(phrase)) {
      return {
        ok: false,
        reason: "Let's keep it kind. That message goes against our community guidelines.",
      };
    }
  }

  // Mask mild profanity, preserving original spacing/casing elsewhere.
  let cleanText = text;
  for (const word of MASKED) {
    const re = new RegExp(`\\b${escapeRe(word)}\\b`, 'gi');
    cleanText = cleanText.replace(re, (m) => maskWord(m));
  }

  let warning = null;
  if (EMAIL_RE.test(text) || PHONE_RE.test(text)) {
    warning = 'Heads up: avoid sharing personal contact info in public chat.';
  }

  return { ok: true, cleanText, warning };
}

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Positive prompts surfaced in empty chats to encourage good vibes.
export const KINDNESS_PROMPTS = [
  'Welcome someone new to the group 👋',
  'Share what you\'re looking forward to this week 🎉',
  'Suggest a spot everyone might enjoy 📍',
  'Give someone a shout-out for something kind 💛',
  'Ask an open question to get people talking 💬',
];

export function promptForIndex(i) {
  return KINDNESS_PROMPTS[i % KINDNESS_PROMPTS.length];
}

// The community code every member accepts during onboarding.
export const COMMUNITY_GUIDELINES = [
  { emoji: '💛', text: 'Be kind. Treat everyone with respect and assume good intent.' },
  { emoji: '🛡️', text: 'Stay safe. Meet in public places and never share private info.' },
  { emoji: '🚫', text: 'No hate, harassment, or bullying — ever.' },
  { emoji: '🙌', text: 'Keep it positive. Lift people up and welcome newcomers.' },
  { emoji: '📣', text: 'Speak up. Report anything that feels off — moderators are here to help.' },
];
