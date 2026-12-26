import type { PartColors, PartTones } from './types.js';

export const WIZARD_ACCENT_CHOICES: string[] = ['#D97757', '#10A37F', '#4796E3', '#8C15F9', '#EC4899', '#EF4444', '#F59E0B', '#06B6D4', '#84CC16', '#64748B'];
export const WIZARD_TONE_CHOICES: string[] = ['#F5D0A9', '#C68B59', '#E2E8F0', '#FDE68A', '#1E293B'];
export const WIZARD_COLOR_CHOICES: string[] = [...WIZARD_ACCENT_CHOICES, ...WIZARD_TONE_CHOICES];
export const WIZARD_FALLBACK_COLOR = '#8C15F9';

const SHADE_FACTOR = 0.62;
const GOLD = '#FFC83D';
const VIOLET = '#7C3AED';

type Rgb = [number, number, number];

export function sanitizeHexColor(value: unknown, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  const clean = value.trim();
  return /^#[0-9a-fA-F]{6}$/.test(clean) ? clean : fallback;
}

const toRgb = (hex: string): Rgb => {
  const clean = sanitizeHexColor(hex, WIZARD_FALLBACK_COLOR);
  return [1, 3, 5].map((offset) => parseInt(clean.slice(offset, offset + 2), 16)) as Rgb;
};

const toHex = (rgb: readonly number[]): string =>
  `#${rgb.map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')).join('')}`.toUpperCase();

/** Moves `from` toward `to`; 0 keeps the first color, 1 gives the second. */
export function blendColor(from: string, to: string, amount: number): string {
  const target = toRgb(to);
  return toHex(toRgb(from).map((n, i) => n + (target[i] - n) * amount));
}

export function shadeColor(hex: string, factor = SHADE_FACTOR): string {
  return toHex(toRgb(hex).map((n) => n * factor));
}

/** Hue in degrees and chroma from 0 to 1. */
function hueOf([r, g, b]: Rgb): { hue: number; chroma: number } {
  const max = Math.max(r, g, b);
  const delta = max - Math.min(r, g, b);
  if (delta === 0) return { hue: 0, chroma: 0 };
  const sector = max === r ? ((g - b) / delta + 6) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  return { hue: sector * 60, chroma: delta / 255 };
}

/** Neighbouring hue at the same brightness and chroma; greys pick up a violet tint. */
function liningColor(hex: string): string {
  const rgb = toRgb(hex);
  const { hue, chroma } = hueOf(rgb);
  if (chroma < 0.2) return blendColor(hex, VIOLET, 0.45);
  const min = Math.min(...rgb);
  const delta = Math.max(...rgb) - min;
  // Warm colors lean toward red and cool ones toward violet, which avoids muddy greens.
  const turn = hue < 70 || hue > 330 ? -35 : 35;
  const sector = ((hue + turn + 360) % 360) / 60;
  const mid = delta * (1 - Math.abs((sector % 2) - 1));
  const order: Rgb[] = [[delta, mid, 0], [mid, delta, 0], [0, delta, mid], [0, mid, delta], [mid, 0, delta], [delta, 0, mid]];
  return blendColor(toHex(order[Math.floor(sector)].map((n) => n + min)), '#1B0838', 0.18);
}

/** Gold trim, or violet on parts that are already yellow. */
function trimColor(hex: string): string {
  const { hue, chroma } = hueOf(toRgb(hex));
  return chroma > 0.4 && hue > 25 && hue < 65 ? VIOLET : GOLD;
}

/** Derives the full material palette for a part while preserving the persisted color value. */
export function partColors(color: string): PartTones {
  const main = sanitizeHexColor(color, WIZARD_FALLBACK_COLOR);
  return {
    main,
    dark: shadeColor(main, 0.48),
    light: blendColor(main, '#FFFFFF', 0.38),
    shade: blendColor(shadeColor(main, 0.78), '#8A1E6A', 0.14),
    trim: trimColor(main),
    lining: liningColor(main),
  };
}

/** Fills in the tones a caller left out, so custom palettes only need `main` and `dark`. */
export const completeTones = (colors: PartColors): PartTones => ({ ...partColors(colors.main), ...colors });

/** Parses user-typed hex (with or without #); returns uppercase #RRGGBB or null. */
export function normalizeHexDraft(draft: string): string | null {
  const trimmed = draft.trim();
  const clean = sanitizeHexColor(trimmed.startsWith('#') ? trimmed : `#${trimmed}`);
  return clean ? clean.toUpperCase() : null;
}
