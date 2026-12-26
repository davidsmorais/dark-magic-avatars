import type { ReactElement } from 'react';
import { wizardClassPalette } from './classTheme.js';
import {
  ball,
  crescent,
  diamond,
  disc,
  fill,
  fine,
  line,
  p,
  renderLayers,
  shade,
  shadeLine,
  shine,
  shineLine,
  starPath,
  type Layer,
} from './layers.js';
import { partColors, shadeColor } from './palette.js';
import { brim, browShadow, cone, hatFrame } from './parts.js';
import type { BodyAnchor, CapeId, HatId, PartKey, PartTones, WizardAvatar, WizardClass } from './types.js';

/** The tones of the user's own color plus the class's accent, detail and glow. */
export interface ClassPartInk extends PartTones {
  accent: string;
  detail: string;
  glow: string;
}

export type ClassPartRenderer = (c: ClassPartInk, a: BodyAnchor) => Layer[];

const VIEW_MIN = 2;
const VIEW_MAX = 62;
const SIDES = [-1, 1] as const;
const INK = '#241226';
const WHITE = '#FFFDF7';
const BONE = '#F6E7C8';
const BONE_DARK = '#6E4B34';
const WOOD = '#A9693A';
const WOOD_DARK = '#4A2A18';
const STRAW = '#EDC45F';
const STRAW_DARK = '#80551D';
const LEAF = '#6CB84A';
const LEAF_DARK = '#23562F';
const FEATHERS = ['#19B5A5', '#FF8A3D', '#E8405A', '#FFC93C', '#5B8DEF'];
const FLAMES = ['#E8302F', '#FF8A1F', '#FFE066'];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/* ── Shared shapes ────────────────────────────────────────────────────── */

/** A feather, leaf or flame blade: pointed at both ends and widest past the middle. */
function blade(bx: number, by: number, tx: number, ty: number, width: number, color: string, stroke: string): Layer[] {
  const length = Math.hypot(tx - bx, ty - by) || 1;
  const nx = (-(ty - by) / length) * width;
  const ny = ((tx - bx) / length) * width;
  const mx = bx + (tx - bx) * 0.6;
  const my = by + (ty - by) * 0.6;
  // Shade whichever long side faces right.
  const s = nx >= 0 ? 1 : -1;
  return [
    fill(p`M${bx} ${by} Q${mx + nx} ${my + ny} ${tx} ${ty} Q${mx - nx} ${my - ny} ${bx} ${by} Z`, color, stroke, 1.1),
    shade(p`M${bx} ${by} Q${mx + nx * s} ${my + ny * s} ${tx} ${ty} Z`, 0.25),
    fine(line(p`M${bx} ${by} L${bx + (tx - bx) * 0.8} ${by + (ty - by) * 0.8}`, stroke, 0.6)),
  ];
}

/** A curved horn growing from (bx, by) and bending through a control point to its tip. */
function horn(bx: number, by: number, cx: number, cy: number, tx: number, ty: number, width: number, color = BONE, stroke = BONE_DARK): Layer[] {
  const s = tx < bx ? -1 : 1;
  const inner = [bx - s * width, by] as const;
  const outer = [bx + s * width, by] as const;
  return [
    fill(p`M${inner[0]} ${inner[1]} Q${cx - s * width * 0.7} ${cy - width * 0.4} ${tx} ${ty} Q${cx + s * width * 0.9} ${cy + width * 0.6} ${outer[0]} ${outer[1]} Z`, color, stroke, 1.3),
    shade(p`M${bx} ${by} Q${cx + s * width * 0.1} ${cy + width * 0.1} ${tx} ${ty} Q${cx + s * width * 0.9} ${cy + width * 0.6} ${outer[0]} ${outer[1]} Z`, 0.24),
    shadeLine(p`M${bx - width * 0.8} ${by - 2.6} L${bx + width * 0.8} ${by - 2.2}`, 0.9, 0.4),
  ];
}

/** A curved headband across the brow. */
function headband(x: number, y: number, half: number, color: string, stroke: string): Layer[] {
  const shape = p`M${x - half} ${y - 1} Q${x} ${y + 2.6} ${x + half} ${y - 1} L${x + half - 0.6} ${y + 3.6} Q${x} ${y + 7} ${x - half + 0.6} ${y + 3.6} Z`;
  return [
    fill(shape, color, stroke, 1.4),
    shade(p`M${x - half + 0.6} ${y + 3.6} Q${x} ${y + 7} ${x + half - 0.6} ${y + 3.6} L${x + half - 0.4} ${y + 1.4} Q${x} ${y + 5} ${x - half + 0.4} ${y + 1.4} Z`),
  ];
}

/** A dome that hugs the top of the head. */
const dome = (x: number, y: number, half: number, peak: number, drop = 4): string =>
  p`M${x - half} ${y + drop} C${x - half - 1} ${peak + 3} ${x - half * 0.5} ${peak} ${x} ${peak} C${x + half * 0.5} ${peak} ${x + half + 1} ${peak + 3} ${x + half} ${y + drop} Q${x} ${y - 1} ${x - half} ${y + drop} Z`;

const domeShade = (x: number, y: number, half: number, peak: number, drop = 4): Layer =>
  shade(p`M${x + half * 0.2} ${peak + 0.4} C${x + half * 0.7} ${peak + 0.8} ${x + half + 1} ${peak + 4} ${x + half} ${y + drop} Q${x + half * 0.5} ${y + 1.6} ${x + 1} ${y + 1.6} Q${x + half * 0.7} ${y - 6} ${x + half * 0.2} ${peak + 0.4} Z`);

const domeShine = (x: number, y: number, half: number, peak: number): Layer =>
  shineLine(p`M${x - half + 2.6} ${y - 1.5} Q${x - half + 2.6} ${peak + 4.4} ${x - half * 0.3} ${peak + 2.4}`, 1.5);

const eye = (x: number, y: number, rx: number, ry: number, iris: string, stroke: string): Layer[] => [
  fill(p`M${x - rx} ${y} Q${x} ${y - ry * 2} ${x + rx} ${y} Q${x} ${y + ry * 2} ${x - rx} ${y} Z`, WHITE, stroke, 0.9),
  fill(disc(x, y, ry * 0.85), iris),
  fill(disc(x, y, ry * 0.3, ry * 0.75), INK),
];

function headFrame(a: BodyAnchor) {
  const { cx: x, brimY: y, brimHalf: h } = hatFrame(a);
  return { x, y, h, up: (rise: number) => Math.max(VIEW_MIN + 1, y - rise) };
}

function cloakFrame(a: BodyAnchor) {
  const x = a.cx;
  const top = a.shoulderY + 1;
  const hem = Math.min(60, a.bottom + 4);
  const l = clamp(a.left - 8, 4, VIEW_MAX);
  const r = clamp(a.right + 8, VIEW_MIN, 60);
  const at = (t: number) => top + (hem - top) * t;
  /** Middle of the cloth that shows beside the body, `t` of the way down. */
  const side = (s: number, t: number) => {
    const edge = a.right - 2 + (r - a.right + 2) * Math.sqrt(t);
    return x + s * ((edge + Math.max(a.right - 1, x)) / 2 - x + 0.4);
  };
  return { a, x, top, hem, l, r, at, side };
}

type CloakFrame = ReturnType<typeof cloakFrame>;

const cloakPath = (f: CloakFrame, hem: string): string =>
  p`M${f.a.left + 2} ${f.top} Q${f.x} ${f.top - 6} ${f.a.right - 2} ${f.top} Q${f.r - 1.4} ${f.at(0.45)} ${f.r} ${f.hem - 2} ` + hem + p` L${f.l} ${f.hem - 2} Q${f.l + 1.4} ${f.at(0.45)} ${f.a.left + 2} ${f.top} Z`;

const softHem = (f: CloakFrame) => p`Q${f.x} ${f.hem + 3} ${f.l} ${f.hem - 2}`;

/** Fills, folds and outlines a cloak; `inner` is drawn over the folds. */
function cloak(c: ClassPartInk, f: CloakFrame, hem = softHem(f), inner: Layer[] = []): Layer[] {
  const shape = cloakPath(f, hem);
  return [
    fill(shape, c.main),
    ...SIDES.flatMap((s) => {
      const shoulder = s < 0 ? f.a.left + 3 : f.a.right - 3;
      const bodyEdge = s < 0 ? f.a.left : f.a.right;
      const corner = s < 0 ? f.l : f.r;
      return [
        fine(fill(p`M${shoulder} ${f.top + 1} L${bodyEdge + (corner - bodyEdge) * 0.32} ${f.hem - 2.4} L${bodyEdge - s * 6} ${f.hem - 2} Z`, c.shade)),
        s > 0
          ? shade(p`M${shoulder} ${f.top + 1} Q${corner - 1.4} ${f.at(0.45)} ${corner} ${f.hem - 2} L${corner - 2.4} ${f.hem - 2} Z`, 0.22)
          : fine(line(p`M${shoulder - 1.4} ${f.top + 5} Q${corner + 2.6} ${f.at(0.5)} ${corner + 2} ${f.hem - 6}`, c.light, 1.1)),
      ];
    }),
    ...inner,
    line(shape, c.dark, 1.7),
  ];
}

const softTrim = (c: ClassPartInk, f: CloakFrame, color: string, lift = 1.6): Layer[] => {
  const d = p`M${f.l + 1.4} ${f.hem - 2 - lift} Q${f.x} ${f.hem + 3 - lift} ${f.r - 1.4} ${f.hem - 2 - lift}`;
  return [fine(line(d, c.dark, 3.2)), line(d, color, 1.8)];
};

/* ── Shaman ───────────────────────────────────────────────────────────── */

const SHAMAN_HATS: Record<HatId, ClassPartRenderer> = {
  // Feather crown
  pointy: (c, a) => {
    const { x, y, h, up } = headFrame(a);
    const fan = [-1, 1, -0.5, 0.5, 0];
    return [
      browShadow(a),
      ...fan.flatMap((t, i) => blade(x + t * (h - 4), y + 1, x + t * (h + 3), up(23 - Math.abs(t) * 9), 5.4, FEATHERS[i], shadeColor(FEATHERS[i], 0.42))),
      ...headband(x, y, h, c.main, c.dark),
      ...[-0.72, -0.4, 0.4, 0.72].flatMap((t, i) => ball(x + t * h, y + 2.6 + (1 - Math.abs(t)) * 1.6, 1.4, i % 3 ? c.accent : FEATHERS[0], c.dark, 0.7)),
      fill(diamond(x, y + 3.6, 3), c.detail, c.dark, 1),
      shine(diamond(x - 0.6, y + 2.8, 1), 0.7),
    ];
  },
  // Beast pelt
  floppy: (c, a) => {
    const { x, y, h, up } = headFrame(a);
    const peak = up(15);
    const pelt = dome(x, y, h, peak, 7);
    return [
      browShadow(a),
      ...SIDES.flatMap((s) => [
        fill(p`M${x + s * (h - 1)} ${peak + 7} Q${x + s * (h + 1)} ${peak - 1} ${x + s * (h - 2)} ${Math.max(VIEW_MIN, peak - 4)} Q${x + s * 5} ${peak - 2} ${x + s * 3} ${peak + 3} Z`, c.main, c.dark, 1.5),
        fine(fill(p`M${x + s * (h - 2)} ${peak + 5} Q${x + s * h} ${peak} ${x + s * (h - 2.6)} ${Math.max(VIEW_MIN + 1.4, peak - 1.6)} Q${x + s * 7} ${peak} ${x + s * 6} ${peak + 3} Z`, '#F29A8E')),
      ]),
      fill(pelt, c.main),
      domeShade(x, y, h, peak, 7),
      domeShine(x, y, h, peak),
      line(pelt, c.dark, 1.6),
      fill(p`M${x - 5.6} ${y - 4} Q${x} ${y - 9} ${x + 5.6} ${y - 4} Q${x + 6} ${y + 2.6} ${x} ${y + 3} Q${x - 6} ${y + 2.6} ${x - 5.6} ${y - 4} Z`, c.light, c.dark, 1.1),
      fill(p`M${x - 2.4} ${y - 4} Q${x} ${y - 5.6} ${x + 2.4} ${y - 4} Q${x + 1.6} ${y - 1.4} ${x} ${y - 1.2} Q${x - 1.6} ${y - 1.4} ${x - 2.4} ${y - 4} Z`, INK),
      ...SIDES.flatMap((s) => [
        fill(p`M${x + s * 8.6} ${y - 5.6} L${x + s * 4.6} ${y - 6.4} L${x + s * 6.4} ${y - 3.4} Z`, c.accent, c.dark, 0.9),
        fill(p`M${x + s * 5} ${y + 1.2} L${x + s * 2.6} ${y + 2.4} L${x + s * 3.6} ${y + 6.2} Z`, WHITE, BONE_DARK, 0.8),
      ]),
    ];
  },
  // Totem mask
  tall: (c, a) => {
    const { x, y, up } = headFrame(a);
    const top = up(20);
    const mask = p`M${x - 9.5} ${y + 3} L${x - 11} ${top + 3} Q${x} ${top - 3} ${x + 11} ${top + 3} L${x + 9.5} ${y + 3} Q${x} ${y + 6.4} ${x - 9.5} ${y + 3} Z`;
    const mid = (top + y) / 2 - 1;
    return [
      browShadow(a),
      ...[-0.8, 0.8, 0].flatMap((t, i) => blade(x + t * 9, top + 4, x + t * 13, Math.max(VIEW_MIN, top - 6 + Math.abs(t) * 3), 3.6, FEATHERS[i + 1], shadeColor(FEATHERS[i + 1], 0.42))),
      ...SIDES.flatMap((s) => fill(p`M${x + s * 10} ${mid - 2} Q${x + s * 16} ${mid - 3} ${x + s * 14.6} ${mid + 4} L${x + s * 10} ${mid + 4} Z`, WOOD, WOOD_DARK, 1.3)),
      fill(mask, WOOD),
      fill(p`M${x - 10.8} ${top + 5} L${x - 11} ${top + 3} Q${x} ${top - 3} ${x + 11} ${top + 3} L${x + 10.8} ${top + 5} Q${x} ${top + 0.6} ${x - 10.8} ${top + 5} Z`, c.main),
      shade(p`M${x + 5} ${top + 0.8} L${x + 11} ${top + 3} L${x + 9.5} ${y + 3} Q${x + 7} ${y + 4.4} ${x + 3} ${y + 4.6} Q${x + 7} ${mid} ${x + 5} ${top + 0.8} Z`),
      fine(shineLine(p`M${x - 8.8} ${top + 7} L${x - 7.8} ${y + 0.6}`, 1.3, 0.4)),
      line(mask, WOOD_DARK, 1.6),
      ...SIDES.flatMap((s) => [
        fill(disc(x + s * 5, mid, 3, 2.7), c.accent, WOOD_DARK, 1),
        fill(disc(x + s * 5, mid + 0.2, 1.3), INK),
        line(p`M${x + s * 8.4} ${mid - 5} L${x + s * 2} ${mid - 3.4}`, c.detail, 1.8),
      ]),
      fine(line(p`M${x} ${mid - 3} L${x - 1.8} ${mid + 4} L${x + 1.8} ${mid + 4}`, WOOD_DARK, 1.2)),
      fill(p`M${x - 6.4} ${y - 2.6} Q${x} ${y - 0.6} ${x + 6.4} ${y - 2.6} L${x + 5.6} ${y + 1.8} Q${x} ${y + 3.8} ${x - 5.6} ${y + 1.8} Z`, WHITE, WOOD_DARK, 1),
      fine(line(p`M${x - 5.8} ${y - 0.2} Q${x} ${y + 1.8} ${x + 5.8} ${y - 0.2} M${x - 3} ${y - 1.8} L${x - 2.8} ${y + 2.6} M${x} ${y - 1.6} L${x} ${y + 2.8} M${x + 3} ${y - 1.8} L${x + 2.8} ${y + 2.6}`, WOOD_DARK, 0.7)),
    ];
  },
  // Straw hat
  wide: (c, a) => {
    const { x, y, h, up } = headFrame(a);
    const half = Math.min(h + 6, 22);
    const top = up(15);
    const hat = p`M${x - half} ${y + 2} Q${x - 7} ${y - 5} ${x} ${top} Q${x + 7} ${y - 5} ${x + half} ${y + 2} Q${x} ${y + 8} ${x - half} ${y + 2} Z`;
    return [
      browShadow(a),
      ...SIDES.flatMap((s) => [
        line(p`M${x + s * (half - 3)} ${y + 3} L${x + s * (half - 3)} ${y + 12}`, STRAW_DARK, 0.9),
        ...ball(x + s * (half - 3), y + 7, 1.6, c.detail, INK, 0.7),
        ...ball(x + s * (half - 3), y + 10.6, 1.4, FEATHERS[0], INK, 0.7),
        ...blade(x + s * (half - 3), y + 12, x + s * (half - 2), y + 18, 2.2, FEATHERS[1], STRAW_DARK),
      ]),
      fill(hat, STRAW),
      shade(p`M${x} ${top} Q${x + 7} ${y - 5} ${x + half} ${y + 2} Q${x + 10} ${y + 5.6} ${x + 2} ${y + 5} Q${x + 5} ${y - 4} ${x} ${top} Z`),
      shadeLine(p`M${x} ${top + 1} L${x - half * 0.6} ${y + 3.8} M${x} ${top + 1} L${x - half * 0.22} ${y + 4.8} M${x} ${top + 1} L${x + half * 0.22} ${y + 4.8} M${x} ${top + 1} L${x + half * 0.6} ${y + 3.8}`, 0.8, 0.4),
      fill(p`M${x - 11.4} ${y - 3} Q${x - 7} ${y - 5} ${x - 5.4} ${y - 7} Q${x} ${y - 5.4} ${x + 5.4} ${y - 7} Q${x + 7} ${y - 5} ${x + 11.4} ${y - 3} Q${x} ${y + 0.6} ${x - 11.4} ${y - 3} Z`, c.main, c.dark, 1),
      fine(line(p`M${x - 8} ${y - 3.4} L${x - 5} ${y - 4.8} L${x - 2} ${y - 2.6} L${x + 1} ${y - 4.6} L${x + 4} ${y - 2.6} L${x + 7} ${y - 4.4}`, c.accent, 1)),
      shineLine(p`M${x - half + 4} ${y + 0.8} Q${x - 9} ${y - 2.4} ${x - 7} ${y - 3}`, 1.1),
      line(hat, STRAW_DARK, 1.6),
    ];
  },
  // Skull headdress
  hood: (c, a) => {
    const { x, y, h, up } = headFrame(a);
    const peak = up(16);
    const cloth = dome(x, y, h, peak + 5, 8);
    return [
      browShadow(a),
      ...SIDES.flatMap((s) => horn(x + s * 8, peak + 8, x + s * (h + 5), peak + 5, x + s * (h + 4), Math.max(VIEW_MIN, peak - 4), 3)),
      fill(cloth, c.main, c.dark, 1.6),
      domeShade(x, y, h, peak + 5, 8),
      fill(p`M${x - 9} ${peak + 8} Q${x - 9} ${peak} ${x} ${peak} Q${x + 9} ${peak} ${x + 9} ${peak + 8} Q${x + 8} ${y - 3} ${x + 5} ${y - 2} L${x + 3.6} ${y + 5} Q${x} ${y + 7} ${x - 3.6} ${y + 5} L${x - 5} ${y - 2} Q${x - 8} ${y - 3} ${x - 9} ${peak + 8} Z`, BONE, BONE_DARK, 1.5),
      shade(p`M${x + 3} ${peak + 0.6} Q${x + 9} ${peak + 1} ${x + 9} ${peak + 8} Q${x + 8} ${y - 3} ${x + 5} ${y - 2} L${x + 3.6} ${y + 5} L${x + 1} ${y + 5.8} L${x + 2} ${y - 3} Q${x + 7} ${peak + 8} ${x + 3} ${peak + 0.6} Z`, 0.2),
      ...SIDES.flatMap((s) => [fill(p`M${x + s * 7} ${peak + 7} Q${x + s * 5} ${peak + 5} ${x + s * 2} ${peak + 9} Q${x + s * 3} ${peak + 12} ${x + s * 6} ${peak + 11} Z`, INK), fine(fill(disc(x + s * 4.4, peak + 9, 1), c.glow))]),
      fine(fill(p`M${x - 1.6} ${y + 1} L${x - 0.4} ${y - 1.6} L${x - 0.4} ${y + 1.6} Z M${x + 1.6} ${y + 1} L${x + 0.4} ${y - 1.6} L${x + 0.4} ${y + 1.6} Z`, INK)),
      fine(line(p`M${x} ${peak + 1.6} L${x} ${peak + 5.4}`, c.detail, 1.6)),
    ];
  },
  // Antler wreath
  crown: (c, a) => {
    const { x, y, h, up } = headFrame(a);
    const top = up(23);
    const leaves = [-0.92, -0.62, -0.32, 0, 0.32, 0.62, 0.92];
    return [
      browShadow(a),
      ...SIDES.flatMap((s) => {
        const antler = p`M${x + s * 6} ${y} Q${x + s * 7} ${y - 8} ${x + s * 13} ${y - 11} Q${x + s * 17} ${y - 14} ${x + s * 15} ${top} M${x + s * 8} ${y - 7} L${x + s * 5.4} ${y - 14} M${x + s * 13} ${y - 11} L${x + s * 10} ${top + 2} M${x + s * 14.6} ${y - 12} L${x + s * 20} ${y - 15}`;
        return [fine(line(antler, BONE_DARK, 4)), line(antler, BONE, 2.2), fine(line(p`M${x + s * 5.6} ${y - 1} Q${x + s * 6.4} ${y - 8} ${x + s * 12} ${y - 11}`, WHITE, 0.8))];
      }),
      ...headband(x, y - 0.6, h - 1, c.main, c.dark),
      ...leaves.flatMap((t, i) => {
        const lx = x + t * (h - 1);
        const ly = y + 2.6 + (1 - Math.abs(t)) * 1.4;
        return blade(lx, ly + 1.6, lx + t * 5, ly - 6.4, 3.2, i % 2 ? '#A6CF4C' : LEAF, LEAF_DARK);
      }),
      ...[-0.55, 0.55].flatMap((t) => ball(x + t * h, y + 3.2, 1.6, c.detail, INK, 0.7)),
      ...Array.from({ length: 5 }, (_, i) => {
        const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        return fill(disc(x + 2.2 * Math.cos(angle), y + 3 + 2.2 * Math.sin(angle), 1.6), '#FF8FB8', '#8A2453', 0.6);
      }),
      fill(disc(x, y + 3, 1.3), c.accent),
    ];
  },
};

const SHAMAN_CAPES: Record<CapeId, ClassPartRenderer> = {
  // Beaded mantle
  classic: (c, a) => {
    const f = cloakFrame(a);
    return [
      ...cloak(c, f, softHem(f), [
        ...SIDES.flatMap((s) => {
          const x0 = s < 0 ? f.l : f.r;
          const y = f.at(0.72);
          return [line(p`M${x0 - s * 1.4} ${y} L${x0 - s * 4} ${y - 3} L${x0 - s * 6.6} ${y} L${x0 - s * 9} ${y - 3}`, c.detail, 1.7), fine(line(p`M${x0 - s * 1.6} ${y - 5} L${x0 - s * 9} ${y - 6}`, c.accent, 1.1))];
        }),
        ...softTrim(c, f, c.lining),
      ]),
      ...Array.from({ length: 9 }, (_, i) => {
        const t = i / 4 - 1;
        const bx = f.x + t * ((f.r - f.l) / 2 - 1.6);
        return ball(bx, f.hem - 2 + (1 - t * t) * 2.6, 1.5, i % 2 ? c.accent : FEATHERS[0], INK, 0.7);
      }).flat(),
    ];
  },
  // Leaf cloak
  tattered: (c, a) => {
    const f = cloakFrame(a);
    const greens = [LEAF, '#A6CF4C', '#3F9A54'];
    const rows = [0.95, 0.68, 0.42];
    return [
      ...cloak(c, f),
      ...rows.flatMap((t, row) =>
        SIDES.flatMap((s) =>
          [0, 1, 2].flatMap((i) => {
            const bx = f.side(s, t) + s * (i - 1) * (2.2 + t * 2.4);
            const by = f.at(t) - 5;
            return blade(bx, by, clamp(bx + s * 1.6, 1, 63), Math.min(VIEW_MAX, by + 8.4), 3.4, greens[(i + row) % 3], LEAF_DARK);
          }),
        ),
      ),
      ...[-6, 0, 6].flatMap((dx) => blade(f.x + dx, f.hem - 4, f.x + dx * 1.1, VIEW_MAX, 3, greens[Math.abs(dx) / 6], LEAF_DARK)),
    ];
  },
  // Feather cloak
  long: (c, a) => {
    const f = cloakFrame(a);
    const colors = [c.main, c.detail, c.accent, FEATHERS[0]];
    return [
      ...cloak(c, f),
      ...SIDES.flatMap((s) =>
        [3, 2, 1, 0].flatMap((i) => {
          const shoulder = s < 0 ? a.left + 4 : a.right - 4;
          const color = colors[i];
          return blade(shoulder, f.top + 1 + i * 1.6, clamp(f.x + s * (f.r - f.x + 2.6 - i * 3.6), 2, 62), Math.min(VIEW_MAX, f.at(0.62) + i * 5.2), 5, color, shadeColor(color, 0.42));
        }),
      ),
    ];
  },
  // Fringed poncho
  short: (c, a) => {
    const f = cloakFrame(a);
    const hem = f.at(0.68);
    const shape = p`M${a.left + 3} ${f.top - 1} Q${f.x} ${f.top - 6} ${a.right - 3} ${f.top - 1} L${f.r + 1} ${hem - 2} Q${f.x} ${hem + 5} ${f.l - 1} ${hem - 2} Z`;
    return [
      ...SIDES.flatMap((s) =>
        Array.from({ length: 4 }, (_, i) => {
          const fx = (s < 0 ? f.l : f.r) - s * i * 2.8;
          return line(p`M${fx} ${hem - 2} L${fx + s * 0.6} ${hem + 5 + i * 0.4}`, i % 2 ? c.accent : c.detail, 1.6);
        }),
      ),
      fill(shape, c.main),
      ...SIDES.flatMap((s) => {
        const edge = s < 0 ? f.l - 1 : f.r + 1;
        const shoulder = s < 0 ? a.left + 3 : a.right - 3;
        const on = (t: number) => shoulder + (edge - shoulder) * t;
        const down = (t: number) => f.top - 1 + (hem - 1 - f.top) * t;
        return [0.42, 0.62, 0.82].map((t, i) => line(p`M${on(t) - s * 0.8} ${down(t)} Q${on(t) - s * 5} ${down(t) + 2.6} ${on(t) - s * 10} ${down(t) + 3.4}`, [c.accent, c.detail, FEATHERS[0]][i], 1.8));
      }),
      shade(p`M${a.right - 3} ${f.top - 1} L${f.r + 1} ${hem - 2} L${f.r - 6} ${hem} Z`),
      line(shape, c.dark, 1.6),
    ];
  },
  // Fur mantle
  collar: (c, a) => {
    const f = cloakFrame(a);
    const fur = '#E9D3AE';
    const furDark = '#7A5638';
    return [
      ...cloak(c, f, softHem(f), softTrim(c, f, c.accent)),
      ...SIDES.flatMap((s) => {
        const sx = s < 0 ? a.left : a.right;
        const shape = p`M${sx - s * 7} ${f.top - 4} L${sx - s * 2.6} ${f.top - 8} L${sx - s * 1} ${f.top - 5.4} L${sx + s * 4} ${f.top - 7} L${sx + s * 4} ${f.top - 3} L${sx + s * 8} ${f.top - 1.4} L${sx + s * 6} ${f.top + 2} L${sx + s * 8.4} ${f.top + 6} L${sx + s * 4} ${f.top + 6} L${sx + s * 2.6} ${f.top + 10} L${sx - s * 4} ${f.top + 6} Z`;
        return [
          fill(shape, fur, furDark, 1.4),
          shade(p`M${sx + s * 6} ${f.top + 2} L${sx + s * 8.4} ${f.top + 6} L${sx + s * 4} ${f.top + 6} L${sx + s * 2.6} ${f.top + 10} L${sx - s * 4} ${f.top + 6} L${sx} ${f.top + 3} Z`, 0.22),
          shadeLine(p`M${sx + s * 1} ${f.top - 2} L${sx + s * 2.4} ${f.top + 0.4} M${sx + s * 3.6} ${f.top + 1} L${sx + s * 4.4} ${f.top + 3.4}`, 0.9),
        ];
      }),
    ];
  },
  // Spirit cloak
  starry: (c, a) => {
    const f = cloakFrame(a);
    return [
      ...SIDES.flatMap((s): Layer[] => {
        const wx = s < 0 ? f.l + 1 : f.r - 1;
        return [
          { d: p`M${wx - s * 3} ${f.at(0.5)} Q${wx + s * 4} ${f.at(0.25)} ${wx} ${f.top - 3} Q${wx - s * 3} ${f.top - 7} ${wx + s * 1.4} ${f.top - 11} Q${wx - s * 7} ${f.top - 7} ${wx - s * 4.4} ${f.top} Q${wx - s * 2} ${f.at(0.2)} ${wx - s * 7} ${f.at(0.4)} Z`, fill: c.glow, opacity: 0.8 },
          fine(fill(disc(wx - s * 2.2, f.top - 4.6, 0.8), INK)),
        ];
      }),
      ...cloak(c, f, softHem(f), softTrim(c, f, c.glow)),
      ...SIDES.flatMap((s) => {
        const gx = f.side(s, 0.7);
        const gy = f.at(0.66);
        return [
          line(p`M${gx} ${gy} Q${gx + 1.8} ${gy - 1.4} ${gx} ${gy - 2.2} Q${gx - 3} ${gy - 1.8} ${gx - 2.4} ${gy + 1} Q${gx - 1} ${gy + 3.4} ${gx + 2} ${gy + 2.4}`, c.glow, 1.3),
          shine(disc(gx, gy + 6, 0.8), 0.9),
        ];
      }),
    ];
  },
};

/* ── Warlock ──────────────────────────────────────────────────────────── */

const WARLOCK_HATS: Record<HatId, ClassPartRenderer> = {
  // Horned hood
  pointy: (c, a) => {
    const { x, y, h, up } = headFrame(a);
    const peak = up(17);
    const hood = p`M${x - h} ${y + 8} C${x - h - 1} ${y - 8} ${x - 7} ${peak + 2} ${x + 1} ${peak} C${x + 9} ${peak + 2} ${x + h + 1} ${y - 8} ${x + h} ${y + 8} Q${x} ${y - 5} ${x - h} ${y + 8} Z`;
    const rim = p`M${x - h + 0.8} ${y + 7} Q${x} ${y - 5.4} ${x + h - 0.8} ${y + 7}`;
    return [
      browShadow(a),
      ...SIDES.flatMap((s) => horn(x + s * (h - 4), y - 6, x + s * (h + 7), y - 9, x + s * (h + 3), up(24), 3.4)),
      fill(hood, c.main),
      shade(p`M${x + 1} ${peak} C${x + 9} ${peak + 2} ${x + h + 1} ${y - 8} ${x + h} ${y + 8} Q${x + h * 0.5} ${y + 1.4} ${x + 3} ${y + 1.4} Q${x + 8} ${y - 8} ${x + 1} ${peak} Z`),
      fine(line(p`M${x - h + 2.6} ${y} Q${x - h + 4} ${y - 8} ${x - 3} ${peak + 4}`, c.light, 1.4)),
      line(hood, c.dark, 1.7),
      fine(line(rim, c.dark, 3.4)),
      line(rim, c.accent, 1.7),
      fill(diamond(x, y - 5.4, 3.4), c.detail, c.dark, 1),
      shine(diamond(x - 0.7, y - 6.4, 1.1), 0.8),
    ];
  },
  // Ram horns
  floppy: (c, a) => {
    const { x, y, h, up } = headFrame(a);
    const peak = up(9);
    const cap = dome(x, y, h - 1, peak, 4);
    return [
      browShadow(a),
      fill(cap, c.main),
      domeShade(x, y, h - 1, peak),
      domeShine(x, y, h - 1, peak),
      line(cap, c.dark, 1.6),
      ...headband(x, y - 1, h - 1, c.accent, c.dark),
      ...SIDES.flatMap((s) => {
        const hx = x + s * (h + 1);
        const hy = y - 3;
        const curl = p`M${x + s * 5} ${y - 6} Q${x + s * 8} ${hy - 9} ${hx + s * 1} ${hy - 7.6} Q${hx + s * 8} ${hy - 5.6} ${hx + s * 6.4} ${hy + 2.4} Q${hx + s * 4} ${hy + 8} ${hx - s * 1.4} ${hy + 6} Q${hx - s * 4.4} ${hy + 3} ${hx - s * 1.4} ${hy + 0.6} Q${hx + s * 1.4} ${hy + 0.4} ${hx + s * 1} ${hy + 2.6} Q${hx + s * 3} ${hy} ${hx} ${hy - 1.6} Q${x + s * 9} ${hy - 1.6} ${x + s * 5} ${y - 6} Z`;
        return [
          fill(curl, BONE, BONE_DARK, 1.4),
          shade(p`M${hx + s * 6.4} ${hy + 2.4} Q${hx + s * 4} ${hy + 8} ${hx - s * 1.4} ${hy + 6} Q${hx + s * 3} ${hy + 5} ${hx + s * 3.6} ${hy + 0.4} Z`),
          shadeLine(p`M${hx - s * 1} ${hy - 7.4} L${hx - s * 0.6} ${hy - 2} M${hx + s * 3.4} ${hy - 6.4} L${hx + s * 1.6} ${hy - 1.6} M${hx + s * 6.6} ${hy - 2.4} L${hx + s * 2.6} ${hy - 0.4} M${hx + s * 5.6} ${hy + 3.6} L${hx + s * 2.4} ${hy + 1.6}`, 0.9, 0.45),
        ];
      }),
      ...ball(x, y + 2.6, 2.3, c.glow, c.dark),
    ];
  },
  // Obsidian spire
  tall: (c, a) => {
    const { x, y, h, up } = headFrame(a);
    const top = up(28);
    const spikes = [[-0.86, 11, 2.8], [0.86, 11, 2.8], [-0.46, 18, 3.4], [0.46, 18, 3.4], [0, 28, 4.2]] as const;
    return [
      browShadow(a),
      ...spikes.flatMap(([t, rise, w]) => {
        const sx = x + t * h;
        const tipX = sx + t * 3;
        const tipY = t === 0 ? top : up(rise);
        return [
          fill(p`M${sx - w} ${y + 1} L${tipX - w * 0.7} ${y - (y - tipY) * 0.62} L${tipX} ${tipY} L${tipX + w * 0.7} ${y - (y - tipY) * 0.62} L${sx + w} ${y + 1} Z`, c.main, c.dark, 1.2),
          shade(p`M${sx} ${y + 1} L${tipX} ${tipY} L${tipX + w * 0.7} ${y - (y - tipY) * 0.62} L${sx + w} ${y + 1} Z`, 0.4),
          fine(line(p`M${sx - w * 0.6} ${y - 1} L${tipX - w * 0.36} ${y - (y - tipY) * 0.6} L${tipX - 0.2} ${tipY + 2.4}`, c.accent, 0.8)),
        ];
      }),
      ...headband(x, y - 0.6, h - 1, c.main, c.dark),
      line(p`M${x - h + 2.4} ${y + 1.4} Q${x} ${y + 5} ${x + h - 2.4} ${y + 1.4}`, c.accent, 1.2),
      fill(p`M${x} ${y - 9} L${x + 2.8} ${y - 3.4} L${x} ${y + 4} L${x - 2.8} ${y - 3.4} Z`, c.detail, c.dark, 1),
      shine(p`M${x} ${y - 9} L${x} ${y - 2.6} L${x - 2.8} ${y - 3.4} Z`, 0.5),
    ];
  },
  // Evil eye hat
  wide: (c, a) => {
    const { x, y, h, up } = headFrame(a);
    const top = up(23);
    const hat = cone(x, y, h - 1, x - 6, top);
    return [
      browShadow(a),
      ...brim(c, x, y, Math.min(h + 6, 22)),
      fill(hat.outline, c.main),
      shade(hat.shadow),
      fine(line(hat.highlight, c.light, 1.3)),
      fill(hat.band(0.03, 0.14), c.accent, c.dark, 0.8),
      line(hat.outline, c.dark, 1.7),
      ...eye(x - 0.4, y - 8, 5.4, 2.7, c.detail, c.dark),
      ...SIDES.map((s) => fine(line(p`M${x - 0.4 + s * 3} ${y - 11} L${x - 0.4 + s * 4.2} ${y - 13}`, c.accent, 0.9))),
    ];
  },
  // Cultist cowl
  hood: (c, a) => {
    const { x, y, h, up } = headFrame(a);
    const peak = up(25);
    const shape = p`M${x - h} ${y + 11} Q${x - h - 1.6} ${y - 4} ${x - 6} ${y - 13} Q${x - 1} ${peak + 4} ${x} ${peak} Q${x + 1} ${peak + 4} ${x + 6} ${y - 13} Q${x + h + 1.6} ${y - 4} ${x + h} ${y + 11} Q${x + h - 2} ${y + 1} ${x} ${y - 2} Q${x - h + 2} ${y + 1} ${x - h} ${y + 11} Z`;
    const rim = p`M${x - h + 0.6} ${y + 9.4} Q${x - h + 2.4} ${y + 0.6} ${x} ${y - 2.6} Q${x + h - 2.4} ${y + 0.6} ${x + h - 0.6} ${y + 9.4}`;
    return [
      browShadow(a),
      fill(shape, c.main),
      shade(p`M${x} ${peak} Q${x + 1} ${peak + 4} ${x + 6} ${y - 13} Q${x + h + 1.6} ${y - 4} ${x + h} ${y + 11} Q${x + h - 2} ${y + 1} ${x + 1} ${y - 2} Q${x + 4} ${y - 10} ${x} ${peak} Z`),
      fine(line(p`M${x - h + 2} ${y - 1} Q${x - h + 3} ${y - 7} ${x - 4} ${y - 13}`, c.light, 1.3)),
      line(shape, c.dark, 1.7),
      fine(line(rim, c.dark, 3.2)),
      line(rim, c.detail, 1.6),
      line(p`M${x} ${y - 17} L${x + 4.6} ${y - 8.4} L${x - 4.6} ${y - 8.4} Z`, c.glow, 1.2),
      fill(disc(x, y - 11, 1.1), c.glow),
    ];
  },
  // Soulfire crown
  crown: (c, a) => {
    const { x, y, h, up } = headFrame(a);
    const fire = (scale: number, color: string, stroke?: string): Layer[] =>
      [-0.78, 0.78, -0.4, 0.4, 0].map((t) => {
        const fx = x + t * (h - 1);
        const tipY = y - (y - up(24 - Math.abs(t) * 13)) * scale;
        const w = 4.8 * scale;
        const midY = y - (y - tipY) * 0.42;
        return fill(p`M${fx - w * 0.7} ${y + 1} Q${fx - w * 1.4} ${midY} ${fx + t * 2 + 1} ${tipY} Q${fx + w * 0.5} ${midY - 2} ${fx + w} ${midY} Q${fx + w} ${y - 1} ${fx + w * 0.7} ${y + 1} Z`, color, stroke, 1.1);
      });
    return [
      browShadow(a),
      ...fire(1, '#3BD65F', '#0E5A35'),
      ...fire(0.7, c.glow).map(fine),
      ...fire(0.4, WHITE).map(fine),
      ...headband(x, y - 0.6, h - 1, c.main, c.dark),
      fine(shineLine(p`M${x - h + 2} ${y + 0.2} Q${x - 6} ${y + 2.2} ${x - 4} ${y + 2.2}`, 1)),
      ...SIDES.flatMap((s) => ball(x + s * (h - 6), y + 2.2, 1.6, c.accent, c.dark, 0.8)),
      fill(p`M${x - 3.4} ${y} Q${x - 3.6} ${y - 4.4} ${x} ${y - 4.4} Q${x + 3.6} ${y - 4.4} ${x + 3.4} ${y} L${x + 1.8} ${y + 1.4} L${x + 1.8} ${y + 4.4} L${x - 1.8} ${y + 4.4} L${x - 1.8} ${y + 1.4} Z`, BONE, INK, 1),
      fill(disc(x - 1.5, y - 1, 1), INK),
      fill(disc(x + 1.5, y - 1, 1), INK),
    ];
  },
};

const rune = (x: number, y: number, color: string, kind: number): Layer =>
  line(
    kind % 3 === 0
      ? p`M${x - 1.4} ${y + 2.4} L${x - 1.4} ${y - 2.4} L${x + 1.6} ${y - 0.6} L${x - 1.4} ${y + 0.6}`
      : kind % 3 === 1
        ? p`M${x} ${y + 2.4} L${x} ${y - 2.4} M${x - 1.8} ${y - 0.4} L${x} ${y - 2.4} L${x + 1.8} ${y - 0.4}`
        : p`M${x - 1.6} ${y - 2.2} L${x + 1.6} ${y + 2.2} M${x + 1.6} ${y - 2.2} L${x - 1.6} ${y + 2.2}`,
    color,
    1.2,
  );

const WARLOCK_CAPES: Record<CapeId, ClassPartRenderer> = {
  // Rune cloak
  classic: (c, a) => {
    const f = cloakFrame(a);
    const points = p`L${f.x + 13} ${f.hem - 5} L${f.x + 7} ${f.hem + 1.4} L${f.x} ${f.hem - 3} L${f.x - 7} ${f.hem + 1.4} L${f.x - 13} ${f.hem - 5}`;
    return [
      ...cloak(c, f, points),
      ...SIDES.flatMap((s, i) => [0.44, 0.68, 0.9].map((t, j) => rune(f.side(s, t), f.at(t) - 1, j % 2 ? c.detail : c.accent, i + j))),
    ];
  },
  // Shredded shroud
  tattered: (c, a) => {
    const f = cloakFrame(a);
    const count = 8;
    const shreds = Array.from({ length: count - 1 }, (_, i) => {
      const x = f.r - ((f.r - f.l) / count) * (i + 1);
      return p`L${x} ${i % 2 === 0 ? f.hem - 9 : f.hem + (i % 4 === 1 ? 1.6 : -1)}`;
    }).join(' ');
    return [
      { d: disc(f.x, f.hem - 1, (f.r - f.l) / 2, 3), fill: c.detail, opacity: 0.3, fine: true },
      ...cloak(c, f, shreds),
      ...SIDES.flatMap((s) => {
        const hx = f.side(s, 0.55);
        const hy = f.at(0.5);
        return [fill(p`M${hx - 1.6} ${hy - 2} L${hx + 1.4} ${hy - 0.6} L${hx + 1} ${hy + 3} L${hx - 1} ${hy + 2} Z`, c.dark), fine(line(p`M${f.side(s, 0.35)} ${f.at(0.22)} L${f.side(s, 0.35) + s} ${f.at(0.36)}`, c.accent, 1))];
      }),
    ];
  },
  // Tentacle cloak
  long: (c, a) => {
    const f = cloakFrame(a);
    return [
      ...cloak(c, f),
      ...SIDES.flatMap((s) => {
        const bx = s < 0 ? a.left : a.right;
        const arm = (y: number, reach: number, lift: number) => {
          const tx = clamp(bx + s * reach, 3, 61);
          const d = p`M${bx - s * 3} ${y + 2} Q${bx + s * reach * 0.6} ${y + 5} ${tx - s * 0.6} ${y - lift * 0.4} Q${tx + s * 0.6} ${y - lift} ${tx - s * 3.4} ${y - lift} Q${tx - s * 5.4} ${y - lift + 1.6} ${tx - s * 3.4} ${y - lift + 2.8}`;
          return [line(d, c.dark, 5), line(d, c.lining, 3), fine(line(p`M${bx} ${y + 2} Q${bx + s * reach * 0.6} ${y + 3.6} ${tx - s * 1.4} ${y - lift * 0.3}`, c.accent, 0.9))];
        };
        return [...arm(Math.min(57, f.hem - 2), 11, 9), ...arm(f.at(0.5), 11, 10)];
      }),
    ];
  },
  // Bat wings
  short: (c, a) => {
    const f = cloakFrame(a);
    return SIDES.flatMap((s) => {
      const root = s < 0 ? a.left + 5 : a.right - 5;
      const tip = s < 0 ? 3 : 61;
      const topY = Math.max(VIEW_MIN + 2, f.top - 15);
      const low = f.top + 15;
      const span = tip - root;
      const wing = p`M${root} ${f.top - 1} Q${root + span * 0.45} ${f.top - 7} ${root + span * 0.72} ${topY} Q${tip} ${topY + 7} ${tip} ${low} Q${root + span * 0.86} ${low - 6} ${root + span * 0.72} ${low - 0.6} Q${root + span * 0.56} ${low - 5} ${root + span * 0.4} ${low + 2} Q${root + span * 0.2} ${low - 3} ${root} ${low} Z`;
      return [
        fill(wing, c.main),
        fine(fill(p`M${root} ${f.top + 2} Q${root + span * 0.5} ${f.top} ${root + span * 0.72} ${topY + 4} L${root + span * 0.72} ${low - 0.6} Q${root + span * 0.56} ${low - 5} ${root + span * 0.4} ${low + 2} Q${root + span * 0.2} ${low - 3} ${root} ${low} Z`, c.shade)),
        line(p`M${root + span * 0.72} ${topY + 1} Q${root + span * 0.94} ${topY + 10} ${tip} ${low - 1} M${root + span * 0.72} ${topY + 1} L${root + span * 0.72} ${low - 1.4} M${root + span * 0.72} ${topY + 1} Q${root + span * 0.44} ${f.top + 2} ${root + span * 0.4} ${low + 1}`, c.accent, 1.1),
        line(wing, c.dark, 1.6),
        fill(p`M${root + span * 0.66} ${topY + 2} L${root + span * 0.74} ${topY - 3} L${root + span * 0.8} ${topY + 2} Z`, BONE, BONE_DARK, 0.9),
      ];
    });
  },
  // Vampire collar
  collar: (c, a) => {
    const f = cloakFrame(a);
    return [
      ...cloak(c, f, softHem(f), softTrim(c, f, c.detail)),
      ...SIDES.flatMap((s) => {
        const sx = s < 0 ? a.left : a.right;
        const tipY = Math.max(VIEW_MIN, f.top - 16);
        return [
          fill(p`M${sx - s * 7} ${f.top + 2} Q${sx - s * 3} ${f.top - 6} ${sx + s * 6} ${tipY} Q${sx + s * 8} ${f.top - 4} ${sx + s * 2} ${f.top + 7} Z`, c.main, c.dark, 1.6),
          fill(p`M${sx - s * 5.6} ${f.top + 1.6} Q${sx - s * 1.6} ${f.top - 5} ${sx + s * 4.8} ${tipY + 4.4} Q${sx + s * 5.6} ${f.top - 4} ${sx + s * 0.6} ${f.top + 4.4} Z`, c.detail),
          shade(p`M${sx - s * 5.6} ${f.top + 1.6} Q${sx + s * 1} ${f.top - 3} ${sx + s * 4.8} ${tipY + 4.4} Q${sx + s * 5.6} ${f.top - 4} ${sx + s * 0.6} ${f.top + 4.4} Z`),
        ];
      }),
    ];
  },
  // Void cloak
  starry: (c, a) => {
    const f = cloakFrame(a);
    return [
      ...cloak({ ...c, main: c.shade }, f, softHem(f), softTrim(c, f, c.accent)),
      ...SIDES.flatMap((s) => [
        ...eye(f.side(s, 0.72), f.at(0.72), 3.6, 1.9, c.glow, c.dark),
        fill(starPath(f.side(s, 0.36), f.at(0.38), 1.9), c.accent),
        shine(disc(f.side(s, 0.5) + s * 2.4, f.at(0.5), 0.7), 0.9),
        shine(disc(f.side(s, 0.95) - s * 2, f.at(0.9), 0.7), 0.9),
      ]),
    ];
  },
};

/* ── Oni ──────────────────────────────────────────────────────────────── */

const ONI_HATS: Record<HatId, ClassPartRenderer> = {
  // Horned kabuto
  pointy: (c, a) => {
    const { x, y, h, up } = headFrame(a);
    const peak = up(17);
    const helmet = dome(x, y, h, peak, 5);
    return [
      browShadow(a),
      ...SIDES.flatMap((s) => horn(x + s * (h - 3), y - 4, x + s * (h + 9), y - 7, x + s * (h + 5), up(23), 3.6)),
      fill(helmet, c.main),
      domeShade(x, y, h, peak, 5),
      shadeLine(p`M${x} ${peak} Q${x - 9} ${peak + 5} ${x - 9} ${y} M${x} ${peak} Q${x + 9} ${peak + 5} ${x + 9} ${y} M${x} ${peak} L${x} ${y}`, 1),
      domeShine(x, y, h, peak),
      line(helmet, c.dark, 1.7),
      ...SIDES.flatMap((s) => fill(p`M${x + s * (h - 4)} ${y} L${x + s * (h + 3)} ${y - 1.6} L${x + s * (h + 2)} ${y + 8} L${x + s * (h - 3)} ${y + 4} Z`, c.detail, c.dark, 1.2)),
      ...headband(x, y - 0.6, h - 2, c.accent, c.dark),
      fill(p`M${x - 7} ${y - 12} Q${x - 6} ${y - 2} ${x} ${y - 2} Q${x + 6} ${y - 2} ${x + 7} ${y - 12} Q${x + 4} ${y - 6} ${x} ${y - 6} Q${x - 4} ${y - 6} ${x - 7} ${y - 12} Z`, c.accent, c.dark, 1),
      ...ball(x, y - 2, 2.3, '#E8302F', c.dark, 0.9),
    ];
  },
  // Wild mane
  floppy: (c, a) => {
    const { x, y, h, up } = headFrame(a);
    const peak = up(17);
    const mane = p`M${x - h} ${y + 3} L${x - h - 6} ${y + 6} L${x - h - 2} ${y - 2} L${x - h - 6} ${y - 5} L${x - h} ${y - 8} L${x - h} ${y - 14} L${x - 7} ${y - 12} L${x - 5} ${peak} L${x} ${y - 13} L${x + 6} ${peak} L${x + 7} ${y - 12} L${x + h} ${y - 14} L${x + h} ${y - 8} L${x + h + 6} ${y - 5} L${x + h + 2} ${y - 2} L${x + h + 6} ${y + 6} L${x + h} ${y + 3} L${x + 9} ${y} L${x + 6} ${y + 4} L${x + 3} ${y - 0.4} L${x} ${y + 3.6} L${x - 3} ${y - 0.4} L${x - 6} ${y + 4} L${x - 9} ${y} Z`;
    return [
      browShadow(a),
      fill(mane, c.main),
      shade(p`M${x + 6} ${peak} L${x + 7} ${y - 12} L${x + h} ${y - 14} L${x + h} ${y - 8} L${x + h + 6} ${y - 5} L${x + h + 2} ${y - 2} L${x + h + 6} ${y + 6} L${x + h} ${y + 3} L${x + 9} ${y} L${x + 6} ${y + 4} L${x + 5} ${y - 6} Z`),
      fine(line(p`M${x - 10} ${y - 3} L${x - 9} ${y - 9} M${x - 5} ${y - 4} L${x - 4.4} ${y - 11} M${x + 1} ${y - 4} L${x + 2.4} ${y - 9}`, c.light, 1.2)),
      line(mane, c.dark, 1.6),
      ...SIDES.flatMap((s) => horn(x + s * 6, y - 5, x + s * 8.4, y - 12, x + s * 6.4, up(20), 2.8, c.accent, c.dark)),
    ];
  },
  // Eboshi
  tall: (c, a) => {
    const { x, y, h, up } = headFrame(a);
    const top = up(25);
    const w = h - 4;
    const hat = p`M${x - w} ${y + 2} L${x - w + 1} ${top + 8} Q${x - w + 2} ${top} ${x + 3} ${top} Q${x + w + 2} ${top + 1} ${x + w} ${top + 9} L${x + w} ${y + 2} Q${x} ${y + 5} ${x - w} ${y + 2} Z`;
    return [
      browShadow(a),
      ...SIDES.flatMap((s) => horn(x + s * (w + 0.6), y, x + s * (w + 6), y - 4, x + s * (w + 5), y - 11, 2.2)),
      fill(hat, c.main),
      shade(p`M${x + 3} ${top} Q${x + w + 2} ${top + 1} ${x + w} ${top + 9} L${x + w} ${y + 2} Q${x + w * 0.6} ${y + 3.4} ${x + 2} ${y + 3.4} L${x + 4} ${top + 9} Z`),
      shineLine(p`M${x - w + 2.6} ${y - 4} L${x - w + 3.2} ${top + 8} Q${x - w + 4} ${top + 3} ${x - 1} ${top + 2.4}`, 1.4),
      fine(line(p`M${x - w + 1.4} ${top + 9} Q${x} ${top + 12} ${x + w - 0.4} ${top + 9.6}`, c.dark, 1.1)),
      line(hat, c.dark, 1.7),
      ...headband(x, y - 1.6, w + 0.6, c.accent, c.dark),
      fill(disc(x, y - 9, 3.6), '#E8302F', c.dark, 1),
      fine(fill(disc(x, y - 9, 1.6), c.accent)),
      ...SIDES.map((s) => line(p`M${x + s * w} ${y + 2} Q${x + s * (w + 2)} ${y + 8} ${x + s * (w + 0.6)} ${y + 13}`, c.detail, 1.5)),
    ];
  },
  // Kasa
  wide: (c, a) => {
    const { x, y, h, up } = headFrame(a);
    const half = Math.min(h + 7, 23);
    const top = up(13);
    const hat = p`M${x - half} ${y + 4} Q${x - half * 0.5} ${top + 3} ${x} ${top} Q${x + half * 0.5} ${top + 3} ${x + half} ${y + 4} Q${x} ${y + 7.4} ${x - half} ${y + 4} Z`;
    return [
      browShadow(a),
      ...SIDES.flatMap((s) => horn(x + s * 9, y - 3, x + s * 14, y - 12, x + s * 12, up(22), 3)),
      fill(hat, c.main),
      shade(p`M${x} ${top} Q${x + half * 0.5} ${top + 3} ${x + half} ${y + 4} Q${x + half * 0.5} ${y + 6} ${x + 2} ${y + 5.8} Q${x + 8} ${y - 3} ${x} ${top} Z`),
      shadeLine(p`M${x} ${top} L${x - half * 0.62} ${y + 4.6} M${x} ${top} L${x + half * 0.62} ${y + 4.6}`, 0.9),
      line(p`M${x - half + 2.4} ${y + 3.2} Q${x} ${y + 6} ${x + half - 2.4} ${y + 3.2}`, c.accent, 1.5),
      shineLine(p`M${x - half + 5} ${y} Q${x - half * 0.5} ${top + 6} ${x - 6} ${top + 4.4}`, 1.3),
      line(hat, c.dark, 1.7),
      fill(disc(x, y - 3, 4), c.detail, c.dark, 1),
      fill(disc(x, y - 3, 2.2), '#E8302F'),
    ];
  },
  // Shinobi hood
  hood: (c, a) => {
    const { x, y, h, up } = headFrame(a);
    const peak = up(13);
    const hood = dome(x, y, h, peak, 9);
    return [
      browShadow(a),
      ...SIDES.map((s) => fill(p`M${x + h - 2} ${y - 1} L${x + h + 7} ${y - 1 + s * 5} L${x + h + 4} ${y + 1 + s * 5.4} Z`, c.detail, c.dark, 1.1)),
      ...SIDES.flatMap((s) => horn(x + s * 7, peak + 4, x + s * 11, peak - 3, x + s * 9, Math.max(VIEW_MIN, peak - 10), 2.8)),
      fill(hood, c.main),
      domeShade(x, y, h, peak, 9),
      domeShine(x, y, h, peak),
      line(hood, c.dark, 1.7),
      ...headband(x, y - 2.4, h - 0.4, c.detail, c.dark),
      fill(p`M${x - 6.4} ${y - 3.4} Q${x} ${y - 1.4} ${x + 6.4} ${y - 3.4} L${x + 6} ${y + 2.2} Q${x} ${y + 4.4} ${x - 6} ${y + 2.2} Z`, '#C9D3E0', INK, 1),
      shine(p`M${x - 5.6} ${y - 2.4} L${x - 2.4} ${y - 1.6} L${x - 4} ${y + 2.2} L${x - 5.4} ${y + 1.8} Z`, 0.7),
      fill(diamond(x, y + 0.4, 1.8), '#E8302F'),
    ];
  },
  // Demon crown
  crown: (c, a) => {
    const { x, y, h, up } = headFrame(a);
    return [
      browShadow(a),
      ...SIDES.flatMap((s) => horn(x + s * (h - 5), y - 1, x + s * (h + 3), y - 9, x + s * (h - 1), up(20), 3.4, '#FF6A3D', '#6E1A22')),
      ...horn(x, y, x + 2.4, y - 10, x + 0.4, up(24), 3.6, '#FF6A3D', '#6E1A22'),
      fill(p`M${x - h + 1} ${y - 1} L${x - h - 1} ${y - 9} L${x - h + 5} ${y - 4} L${x - 4.4} ${y - 9} L${x} ${y - 4} L${x + 4.4} ${y - 9} L${x + h - 5} ${y - 4} L${x + h + 1} ${y - 9} L${x + h - 1} ${y - 1} L${x + h - 1.6} ${y + 3.4} Q${x} ${y + 7} ${x - h + 1.6} ${y + 3.4} Z`, c.accent, c.dark, 1.5),
      shade(p`M${x - h + 1.6} ${y + 3.4} Q${x} ${y + 7} ${x + h - 1.6} ${y + 3.4} L${x + h - 1} ${y - 1} L${x + h + 1} ${y - 9} L${x + h - 4} ${y} Q${x} ${y + 4} ${x - h + 1.4} ${y + 0.6} Z`, 0.24),
      fine(line(p`M${x - h + 2.4} ${y + 0.4} Q${x} ${y + 3.8} ${x + h - 2.4} ${y + 0.4}`, c.main, 1.4)),
      ...SIDES.flatMap((s) => ball(x + s * 7.4, y - 0.6, 1.7, c.main, c.dark, 0.8)),
      ...ball(x, y + 0.6, 2.4, '#E8302F', c.dark, 0.9),
    ];
  },
};

const ONI_CAPES: Record<CapeId, ClassPartRenderer> = {
  // Haori
  classic: (c, a) => {
    const f = cloakFrame(a);
    return [
      ...cloak(c, f, softHem(f), softTrim(c, f, c.accent)),
      ...SIDES.flatMap((s) => {
        const sx = s < 0 ? a.left + 3 : a.right - 3;
        const end = clamp(sx + s * 13, 3, 61);
        const low = f.at(0.74);
        return [
          fill(p`M${sx} ${f.top - 1} Q${sx + s * 7} ${f.top} ${end} ${f.at(0.34)} L${end} ${low} L${sx + s * 4} ${low - 1} Z`, c.main, c.dark, 1.5),
          fill(p`M${end} ${low - 3.6} L${end} ${low} L${sx + s * 4} ${low - 1} L${sx + s * 3.6} ${low - 4.6} Z`, c.detail, c.dark, 0.9),
          shade(p`M${sx} ${f.top - 1} L${sx + s * 4} ${low - 1} L${sx + s * 6.4} ${low - 4} Z`),
          fill(disc(end - s * 5, f.at(0.4), 2.3), c.accent, c.dark, 0.7),
          fine(fill(disc(end - s * 5, f.at(0.4), 1), c.main)),
        ];
      }),
    ];
  },
  // Flame jinbaori
  tattered: (c, a) => {
    const f = cloakFrame(a);
    return [
      ...cloak(c, f),
      ...FLAMES.flatMap((color, i) => {
        const height = 14 - i * 4.4;
        return SIDES.map((s) => {
          const edge = s < 0 ? f.l : f.r;
          const at = (t: number) => edge - s * t;
          const flame = fill(
            p`M${at(0.4 + i * 0.6)} ${f.hem - 1.6} L${at(1 + i * 0.6)} ${f.hem - height} Q${at(2.6)} ${f.hem - height * 0.5} ${at(4.4)} ${f.hem - height * 0.66} Q${at(5)} ${f.hem - height * 1.1} ${at(7.4)} ${f.hem - height * 1.2} Q${at(7)} ${f.hem - height * 0.6} ${at(10.4)} ${f.hem - height * 0.5} L${at(17)} ${f.hem} Z`,
            color,
          );
          return i === 2 ? fine(flame) : flame;
        });
      }),
      line(cloakPath(f, softHem(f)), c.dark, 1.7),
    ];
  },
  // Wave robe
  long: (c, a) => {
    const f = cloakFrame({ ...a, bottom: Math.max(a.bottom, 57) });
    const waves: Layer[] = [];
    for (let row = 0; row < 3; row += 1) {
      const y = f.hem - 7.4 + row * 3.6;
      for (let i = 0; i < 8; i += 1) {
        const wx = f.l + 2 + i * ((f.r - f.l - 4) / 7.5) + (row % 2) * 2.6;
        if (wx > f.r - 1.6) continue;
        const r = 3.4;
        waves.push(
          fill(p`M${wx - r} ${y + 3} C${wx - r} ${y - 2.4} ${wx + r} ${y - 2.4} ${wx + r} ${y + 3} Z`, row % 2 ? '#2E7FD1' : '#4FB4F0', '#17386E', 0.8),
          fine(line(p`M${wx - r * 0.5} ${y + 2.6} C${wx - r * 0.5} ${y - 0.2} ${wx + r * 0.5} ${y - 0.2} ${wx + r * 0.5} ${y + 2.6}`, WHITE, 0.8)),
        );
      }
    }
    return [...cloak(c, f), ...waves, ...SIDES.map((s) => fill(disc(f.side(s, 0.38), f.at(0.36), 2.2), c.accent, c.dark, 0.8))];
  },
  // Straw mino
  short: (c, a) => {
    const f = cloakFrame(a);
    const tier = (t: number, reach: number): Layer[] =>
      SIDES.flatMap((s) =>
        [4, 3, 2, 1, 0].flatMap((i) => {
          const sx = (s < 0 ? a.left + 4 : a.right - 4) - s * i * 1.4;
          return blade(sx, f.top + t * 6, clamp(f.x + s * (f.r - f.x + reach - i * 3.4), 2, 62), f.at(0.36 + t * 0.34) + i * 2.2, 2.8, i % 2 ? '#D9A441' : STRAW, STRAW_DARK);
        }),
      );
    return [
      ...tier(1, 0.6),
      ...tier(0, 1.6),
      line(p`M${a.left + 3} ${f.top - 1} Q${f.x} ${f.top - 7} ${a.right - 3} ${f.top - 1}`, c.dark, 4.4),
      line(p`M${a.left + 3} ${f.top - 1} Q${f.x} ${f.top - 7} ${a.right - 3} ${f.top - 1}`, c.main, 2.6),
    ];
  },
  // Sode armour
  collar: (c, a) => {
    const f = cloakFrame(a);
    return [
      ...cloak(c, f, softHem(f), softTrim(c, f, c.accent)),
      ...SIDES.flatMap((s) => {
        const sx = s < 0 ? a.left - 0.6 : a.right + 0.6;
        const out = clamp(sx + s * 9, 3, 61);
        return [3, 2, 1, 0].flatMap((i) => {
          const y = f.top - 6 + i * 4.4;
          return [
            fill(p`M${sx - s * 4} ${y - 0.6} L${out - s * 0.6} ${y + 1.4} L${out} ${y + 6.6} L${sx - s * 4} ${y + 4.6} Z`, i % 2 ? c.main : c.lining, c.dark, 1.2),
            fine(line(p`M${sx - s * 2.6} ${y + 3.6} L${out - s * 1.4} ${y + 5.2}`, c.accent, 1)),
            ...(i === 0 ? [line(p`M${sx - s * 3.4} ${y + 0.4} L${out - s * 1.4} ${y + 2.2}`, c.accent, 1.8)] : []),
          ];
        });
      }),
    ];
  },
  // Thunder drums
  starry: (c, a) => {
    const f = cloakFrame(a);
    const cy = clamp(f.top - 2, 30, 39);
    const rx = Math.min(25, (a.right - a.left) / 2 + 9);
    const ry = 23;
    const drums = [198, 226, 314, 342, 170, 10].map((deg) => {
      const rad = (deg * Math.PI) / 180;
      return [f.x + rx * Math.cos(rad), cy + ry * Math.sin(rad)] as const;
    });
    const ring = disc(f.x, cy, rx, ry);
    return [
      fine(line(ring, c.dark, 3.4)),
      line(ring, c.accent, 1.8),
      ...cloak(c, f, softHem(f), softTrim(c, f, c.accent)),
      ...drums.flatMap(([dx, dy]) => [
        fill(disc(dx, dy, 4.6), '#C8322F', '#7A1420', 1.2),
        fill(disc(dx, dy, 2.9), WHITE),
        fine(line(p`M${dx} ${dy - 2} Q${dx + 1.8} ${dy - 0.6} ${dx} ${dy} Q${dx - 1.8} ${dy + 0.6} ${dx} ${dy + 2}`, INK, 1)),
        shade(crescent(dx, dy, 4.6), 0.2),
      ]),
    ];
  },
};

/** Class hats and capes, keyed by the same ids as the wizard's own. */
export const CLASS_PARTS: Record<Exclude<WizardClass, 'wizard'>, { hat: Record<HatId, ClassPartRenderer>; cape: Record<CapeId, ClassPartRenderer> }> = {
  shaman: { hat: SHAMAN_HATS, cape: SHAMAN_CAPES },
  warlock: { hat: WARLOCK_HATS, cape: WARLOCK_CAPES },
  oni: { hat: ONI_HATS, cape: ONI_CAPES },
};

/** Layers for a part its class redraws, or null when the ordinary part should be used. */
export function classPartLayers(avatar: WizardAvatar, key: PartKey, a: BodyAnchor): Layer[] | null {
  const wizardClass = avatar.class ?? 'wizard';
  if (wizardClass === 'wizard' || (key !== 'hat' && key !== 'cape')) return null;
  const { accent, detail, glow, ...theme } = wizardClassPalette(avatar, wizardClass);
  const renderers = CLASS_PARTS[wizardClass][key] as Record<string, ClassPartRenderer | undefined>;
  return renderers[avatar[key].id]?.({ ...partColors(theme[key]), accent, detail, glow }, a) ?? null;
}

/* ── Class markings ───────────────────────────────────────────────────── */

export function renderClassTorso(kind: WizardClass, accent: string, detail: string, a: BodyAnchor): ReactElement | null {
  if (kind === 'wizard') return null;
  const x = a.cx;
  // Sits below the mouth, or as low as the body allows.
  const y = Math.min(a.bottom - 6.5, a.mouthY + 6);
  if (kind === 'shaman') {
    const cord = p`M${x - 9} ${y - 2} Q${x - 5} ${y + 5.4} ${x} ${y + 5.4} Q${x + 5} ${y + 5.4} ${x + 9} ${y - 2}`;
    return renderLayers([
      line(cord, WOOD_DARK, 1.6),
      ...[-7, -3.8, 3.8, 7].flatMap((dx, i) => ball(x + dx, y + 4.8 - dx * dx * 0.08, 1.5, i % 3 ? FEATHERS[0] : accent, INK, 0.7)),
      fill(p`M${x - 2.6} ${y + 4} L${x + 2.6} ${y + 4} L${x} ${y + 9.6} Z`, BONE, BONE_DARK, 1),
      fill(disc(x, y + 5.6, 0.9), detail),
    ]);
  }
  if (kind === 'warlock') {
    return renderLayers([
      line(p`M${x - 8} ${y - 3} L${x} ${y + 4} L${x + 8} ${y - 3}`, INK, 2.8),
      line(p`M${x - 8} ${y - 3} L${x} ${y + 4} L${x + 8} ${y - 3}`, accent, 1.4),
      fill(diamond(x, y + 6, 4), detail, INK, 1.2),
      shade(p`M${x} ${y + 2} L${x + 4} ${y + 6} L${x} ${y + 10} Z`),
      shine(p`M${x} ${y + 3.4} L${x} ${y + 6} L${x - 2.6} ${y + 6} Z`, 0.7),
    ]);
  }
  const beltY = Math.min(a.bottom - 3.4, a.mouthY + 9.5);
  const belt = p`M${x - 8.8} ${beltY - 1} Q${x} ${beltY + 2} ${x + 8.8} ${beltY - 1}`;
  // Short bodies have no chest to cross a collar over.
  const collar = beltY - a.mouthY > 7
    ? ([[1, WHITE], [-1, detail]] as const).flatMap(([s, color]) => {
        const lapel = p`M${x + s * 8.4} ${beltY - 5.4} L${x} ${beltY}`;
        return [line(lapel, INK, 3.8), line(lapel, color, 2.3)];
      })
    : [];
  return renderLayers([...collar, line(belt, INK, 4.2), line(belt, accent, 2.6), ...ball(x, beltY + 0.4, 2, '#E8302F', INK, 0.8)]);
}

export function renderClassFace(kind: WizardClass, accent: string, detail: string, a: BodyAnchor): ReactElement | null {
  if (kind === 'wizard') return null;
  const x = a.cx;
  const y = a.eyeY;
  const out = a.eyeGap + 3.4;
  if (kind === 'shaman') {
    return renderLayers(
      SIDES.flatMap((s) => [
        line(p`M${x + s * out} ${y + 3.8} L${x + s * (out - 1.6)} ${y + 6.8}`, detail, 1.5),
        line(p`M${x + s * (out - 2.8)} ${y + 4.6} L${x + s * (out - 4)} ${y + 7}`, WHITE, 1.3),
      ]),
    );
  }
  if (kind === 'warlock') {
    return renderLayers(
      SIDES.flatMap((s) => [
        line(p`M${x + s * (out - 2)} ${y + 4.2} L${x + s * (out - 2)} ${y + 8}`, detail, 1.3),
        fill(disc(x + s * (out - 2), y + 8.4, 0.9), accent),
      ]),
    );
  }
  return renderLayers([
    ...SIDES.map((s) => line(p`M${x + s * (out - 0.4)} ${y + 3} L${x + s * (out - 3)} ${y + 5}`, '#7A1020', 1.7)),
    ...SIDES.map((s) => line(p`M${x + s * (a.eyeGap + 3.6)} ${y - 5} L${x + s * (a.eyeGap - 2.6)} ${y - 3.6}`, '#4A0D1A', 2)),
  ]);
}

export function renderClassFaceAfterMouth(kind: WizardClass, a: BodyAnchor): ReactElement | null {
  if (kind !== 'oni') return null;
  const x = a.cx;
  const y = a.mouthY;
  return renderLayers(
    SIDES.flatMap((s) => [
      fill(p`M${x + s * 6} ${y + 1.8} Q${x + s * 6.4} ${y - 1.4} ${x + s * 4.8} ${y - 3.4} Q${x + s * 3.4} ${y - 0.8} ${x + s * 3.4} ${y + 2.2} Z`, WHITE, '#6B2833', 0.9),
      shade(p`M${x + s * 6} ${y + 1.8} Q${x + s * 6.4} ${y - 1.4} ${x + s * 4.8} ${y - 3.4} Q${x + s * 5} ${y - 0.8} ${x + s * 4.6} ${y + 2} Z`, 0.18),
    ]),
  );
}
