export type ThemePreference = 'light' | 'dark';

export interface AppColors {
  primary: string;
  secondary: string;
  success: string;
  warning: string;
  error: string;
  bg: string;
  card: string;
  text: string;
  muted: string;
  border: string;
}

// Theme: light lavender screen with deep-purple accents.
// Extracted from the reference dashboard:
//   bg     #F5F1F9  pale lavender screen background
//   card   #FFFFFF  white cards
//   primary #5E3FB8  deep violet — buttons, active tab, gradients
//   secondary #7C5EE5  brighter violet for accents/highlights
//   text   #1C1428  near-black plum
//   muted  #6F6685  gray-purple muted
//   border #E5DEF0  very subtle lavender border
//
// Inline-only helpers (used directly in screens, not in this map):
//   #2C1F45  deep plum — dark accent / hero card background
//   #EDE3F5  soft lavender — chip / soft surface tint
//   #D4C7EF  light lavender ring
export const LightColors: AppColors = {
  primary: '#5E3FB8',
  secondary: '#7C5EE5',
  success: '#22A06B',
  warning: '#E0A100',
  error: '#E03B55',
  bg: '#F5F1F9',
  card: '#FFFFFF',
  text: '#1C1428',
  muted: '#6F6685',
  border: '#E5DEF0',
};

export const DarkColors: AppColors = {
  primary: '#7C5EE5',
  secondary: '#A78FE0',
  success: '#3FC290',
  warning: '#F5C36E',
  error: '#FF6B81',
  bg: '#1A1228',
  card: '#2C1F45',
  text: '#F5F0F9',
  muted: '#A095AB',
  border: '#3D2F5A',
};

export const Colors = LightColors;
export type ColorKey = keyof AppColors;
