import { PixelCanvas, type PixelInk } from './pixel.js';
import { partColors } from './palette.js';
import type { BodyAnchor, WizardClass } from './types.js';

const ink = (color: string): PixelInk => partColors(color);

/** Necklace, pendant or sash worn over the body. */
export function drawClassPixelTorso(c: PixelCanvas, k: WizardClass, a: BodyAnchor, accent: string, detail: string): void {
  const x = a.cx;
  const y = Math.min(56, a.mouthY + 9);
  const trim = ink(accent);
  if (k === 'shaman') {
    c.line(x - 8, y - 5, x, y + 1, trim.main);
    c.line(x + 8, y - 5, x, y + 1, trim.main);
    c.sprite(['.L.', 'LMD', '.D.'], x, y + 1, ink(detail));
  } else if (k === 'warlock') {
    c.line(x - 8, y - 5, x, y, trim.dark);
    c.line(x + 8, y - 5, x, y, trim.dark);
    c.sprite(['.L.', 'LMD', '.D.'], x, y, trim);
  } else if (k === 'oni') {
    const belt = Math.min(a.bottom - 3, a.mouthY + 9);
    c.line(x - 8, belt, x + 8, belt, trim.main);
    c.line(x - 2, belt, x, belt, '#E8302F');
  }
}

/** Face paint under the eyes, or tusks when `afterMouth` is set. */
export function drawClassPixelFace(c: PixelCanvas, k: WizardClass, a: BodyAnchor, accent: string, detail: string, afterMouth = false): void {
  const x = a.cx;
  const y = a.eyeY;
  const g = a.eyeGap;
  for (const side of [-1, 1]) {
    if (afterMouth) {
      if (k === 'oni') c.line(x + side * 6, a.mouthY - 2, x + side * 6, a.mouthY, '#FFF3DC');
    } else if (k === 'shaman') {
      c.line(x + side * (g + 4), y + 3, x + side * (g + 4), y + 6, detail);
    } else if (k === 'warlock') {
      c.line(x + side * (g + 1), y + 4, x + side * (g + 1), y + 4, detail);
      c.line(x + side * (g + 1), y + 6, x + side * (g + 1), y + 6, accent);
    } else if (k === 'oni') {
      c.line(x + side * (g + 3), y - 5, x + side * (g - 2), y - 3, '#4A0D1A');
    }
  }
}
