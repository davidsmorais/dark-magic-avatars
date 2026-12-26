import { describe, expect, it } from 'vitest';
import { partColors, shadeColor } from '../src/palette.js';
import { pixelInk } from '../src/pixelParts.js';

describe('three-tone avatar palette', () => {
  it('derives distinct highlight, base and outline tones', () => {
    const tones = partColors('#8C15F9');
    expect(tones.main).toBe('#8C15F9');
    expect(tones.dark).not.toBe(tones.main);
    expect(tones.light).not.toBe(tones.main);
    expect(tones.light).not.toBe(tones.dark);
  });
  it('preserves the shade helper contract', () => {
    expect(shadeColor('#FFFFFF')).toBe('#9E9E9E');
  });
  it('uses the three-tone palette in pixel ink', () => {
    const ink = pixelInk('#10A37F');
    expect(ink.main).toBe('#10A37F');
    expect(ink.dark).toBe('#084E3D');
    expect(ink.light).toMatch(/^#[0-9A-F]{6}$/);
  });
});
