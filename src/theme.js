// Colours and sizes used across the app, so every screen looks the same.

export const colors = {
  background: '#FAF9F5', // warm off-white page
  surface: '#FFFFFF', // cards and inputs
  muted: '#F0EFEA', // light grey for chips and search boxes
  border: '#E2E0D8',

  primary: '#2C4536', // deep green for main buttons
  onPrimary: '#FFFFFF', // text on primary

  text: '#14201A',
  textSecondary: '#5A6660',
  danger: '#8C3A34',

  // Soft card colours
  sage: '#DCE8DC',
  butter: '#FBEFC6',
  sky: '#D9EAF3',
  lavender: '#E7E1F0',
  blush: '#F7E4E4',
};

// Cards cycle through these colours so a list is easy to scan.
export const cardColors = [colors.sage, colors.butter, colors.sky, colors.lavender, colors.blush];

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radius = {
  sm: 12,
  md: 20,
  lg: 28,
};
