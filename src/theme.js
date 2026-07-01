// Central design tokens for PartyChat. A warm, festive, night-out palette
// that stays readable and calm — the vibe is "friendly gathering", not "club".

export const colors = {
  bg: '#12082e',
  bgElevated: '#1c1146',
  surface: '#241659',
  surfaceMuted: '#2e1e6b',
  border: '#3a2a7a',

  primary: '#ff5c9e', // party pink
  primaryDark: '#d13d7d',
  accent: '#7c5cff', // electric violet
  accentSoft: '#a48bff',
  mint: '#3ad6b0', // "safe / positive" signals
  amber: '#ffcc4d',
  danger: '#ff6b6b',

  text: '#f5f2ff',
  textMuted: '#b7abe0',
  textFaint: '#8579b8',

  onPrimary: '#ffffff',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
};

export const font = {
  h1: 30,
  h2: 22,
  h3: 18,
  body: 15,
  small: 13,
  tiny: 11,
};

export const shadow = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
  },
};
