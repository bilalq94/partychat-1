// Central design tokens for PartyChat. A warm, festive, night-out palette
// that stays readable and calm — the vibe is "friendly gathering", not "club".

export const colors = {
  bg: '#0b1220',
  bgElevated: '#111c30',
  surface: '#16243d',
  surfaceMuted: '#1e2f4d',
  border: '#2b3d5f',

  primary: '#2f7bff', // electric blue
  primaryDark: '#1f5fd0',
  accent: '#12b8c9', // cyan
  accentSoft: '#5fe1ec',
  mint: '#2fe08a', // "safe / positive" signals
  amber: '#ffc043',
  danger: '#ff5c6c',

  text: '#eef4ff',
  textMuted: '#9fb2d0',
  textFaint: '#6c81a6',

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
