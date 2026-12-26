import type { ReactElement } from 'react';
import { completeTones } from './palette.js';
import {
  ball,
  crescent,
  disc,
  fill,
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
import type {
  BodyAnchor,
  BodyId,
  CapeId,
  EyesId,
  HatId,
  MouthId,
  PartColors,
  PartKey,
  PartTones,
  StaffId,
} from './types.js';

export type PartRenderer = (c: PartColors, a: BodyAnchor) => ReactElement;
type PartLayers = (c: PartTones, a: BodyAnchor) => Layer[];

const VIEW_MIN = 2;
const VIEW_MAX = 62;
const WHITE = '#FFFDF7';
const BLUSH = '#FF4F79';
const WOOD = '#9A6238';
const WOOD_DARK = '#4A2A18';

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Turns a set of layered parts into renderers that accept a bare `{ main, dark }` palette. */
function toRenderers<Id extends string>(parts: Record<Id, PartLayers>): Record<Id, PartRenderer> {
  const entries = Object.entries<PartLayers>(parts).map(([id, draw]) => [
    id,
    ((c, a) => renderLayers(draw(completeTones(c), a))) satisfies PartRenderer,
  ]);
  return Object.fromEntries(entries) as Record<Id, PartRenderer>;
}

/* ── Body ─────────────────────────────────────────────────────────────── */

export const BODY_ANCHORS: Record<BodyId, BodyAnchor> = {
  round: { cx: 32, top: 29, bottom: 57, left: 16, right: 48, eyeY: 40, eyeGap: 6, mouthY: 48, shoulderY: 34, browHalf: 13 },
  tall: { cx: 32, top: 24, bottom: 57, left: 21, right: 43, eyeY: 34, eyeGap: 5, mouthY: 42, shoulderY: 30, browHalf: 9.6 },
  pear: { cx: 32, top: 27, bottom: 56, left: 16, right: 48, eyeY: 35, eyeGap: 5, mouthY: 42, shoulderY: 37, browHalf: 8 },
  squat: { cx: 32, top: 37, bottom: 57, left: 13, right: 51, eyeY: 45, eyeGap: 7, mouthY: 51, shoulderY: 41, browHalf: 17 },
  ghost: { cx: 32, top: 25, bottom: 56, left: 18, right: 46, eyeY: 37, eyeGap: 6, mouthY: 45, shoulderY: 32, browHalf: 11.5 },
  drop: { cx: 32, top: 31, bottom: 57, left: 18, right: 46, eyeY: 45, eyeGap: 6, mouthY: 51, shoulderY: 39, browHalf: 8 },
};

/** Fill, shaded side, highlight, outline, then cheeks and nose. */
function body(id: BodyId, outline: string, shadow: string, highlight: string): PartLayers {
  const a = BODY_ANCHORS[id];
  const cheek = a.eyeGap + 2.6;
  return (c) => [
    fill(outline, c.main),
    { d: shadow, fill: c.shade },
    line(highlight, c.light, 2.4),
    ...[-1, 1].map((s): Layer => ({ d: disc(a.cx + s * cheek, a.eyeY + 4.4, 2.3, 1.4), fill: BLUSH, opacity: 0.38 })),
    line(outline, c.dark, 2),
    shade(disc(a.cx + 0.3, a.eyeY + 3.6, 1.8, 1.3), 0.4),
    fill(disc(a.cx, a.eyeY + 3, 1.7, 1.2), c.light),
  ];
}

export const BODY_PARTS: Record<BodyId, PartRenderer> = toRenderers<BodyId>({
  round: body('round', disc(32, 43, 16, 14), crescent(32, 43, 16, 14), 'M19.5 41 Q20.5 35.5 25 32.8'),
  tall: body(
    'tall',
    'M21 35 C21 28.9 25.9 24 32 24 C38.1 24 43 28.9 43 35 L43 46 C43 52.1 38.1 57 32 57 C25.9 57 21 52.1 21 46 Z',
    'M38 25.8 C41 27.6 43 31 43 35 L43 46 C43 52.1 38.1 57 32 57 C29.4 57 27 56.1 25 54.5 Q38 53.5 38.8 42 L38.8 32 Q38.8 28.5 38 25.8 Z',
    'M24.2 42 L24.2 35 Q24.4 30.4 27.4 28.2',
  ),
  pear: body(
    'pear',
    'M32 27 C26 27 23 32 23 37 C17 41 15 48 16 52 C17 57 47 57 48 52 C49 48 47 41 41 37 C41 32 38 27 32 27 Z',
    'M38.4 30 C40.2 32 41 34.5 41 37 C47 41 49 48 48 52 C47.4 55 36 55.8 26 55.3 Q42.5 53.5 42.4 47.5 Q42 42 37 38.8 Q39.6 34 38.4 30 Z',
    'M19.4 48 Q20.4 43 25 39.6',
  ),
  squat: body('squat', disc(32, 47, 19, 10), crescent(32, 47, 19, 10), 'M16.5 45.5 Q18.5 41.6 23.5 40'),
  ghost: body(
    'ghost',
    'M18 40 C18 30 24 25 32 25 C40 25 46 30 46 40 L46 56 L42 52 L38 56 L34 52 L30 56 L26 52 L22 56 L18 52 Z',
    'M39 26.5 C43.6 29 46 34 46 40 L46 56 L42 52 L38 56 L36 54 Q41.4 48 41.4 39 Q41.4 31 39 26.5 Z M30 56 L26 52 L28.5 50.5 L31.8 54.2 Z',
    'M21.4 42 Q21 32.5 27 29',
  ),
  drop: body(
    'drop',
    'M32 25 C37 33 46 38 46 46 C46 53 40 57 32 57 C24 57 18 53 18 46 C18 38 27 33 32 25 Z',
    'M32 25 C37 33 46 38 46 46 C46 53 40 57 32 57 C28.4 57 25.2 56.3 22.6 54.8 Q40.4 54.4 41 45.5 Q40.6 38 32 25 Z',
    'M21.4 47 Q21.4 42 25.6 38',
  ),
});

/* ── Hat ──────────────────────────────────────────────────────────────── */

export function hatFrame(a: BodyAnchor) {
  const brimY = a.top + 3;
  const brimHalf = clamp((a.right - a.left) / 2 + 1, 11, 16);
  return { cx: a.cx, brimY, brimHalf, coneHalf: brimHalf - 4 };
}

/** The shadow a hat drops on the brow. It stays inside the body silhouette. */
export function browShadow(a: BodyAnchor): Layer {
  const y = a.top + 6;
  const half = a.browHalf ?? (a.right - a.left) / 2 - 4;
  return shade(p`M${a.cx - half} ${y} Q${a.cx} ${y + 5} ${a.cx + half} ${y} Q${a.cx} ${y - 5} ${a.cx - half} ${y} Z`, 0.34);
}

/** A hat cone with concave sides, plus the shapes that sit on it. */
export function cone(cx: number, baseY: number, half: number, tipX: number, tipY: number) {
  const lean = (tipX - cx) * 0.3;
  const midY = (baseY + tipY) / 2;
  const edge = (side: number, t: number) => {
    const u = 1 - t;
    return [
      u * u * (cx + side * half) + 2 * u * t * (cx + side * half * 0.5 + lean) + t * t * tipX,
      u * u * baseY + 2 * u * t * midY + t * t * tipY,
    ] as const;
  };
  return {
    outline: p`M${cx - half} ${baseY} Q${cx - half * 0.5 + lean} ${midY} ${tipX} ${tipY} Q${cx + half * 0.5 + lean} ${midY} ${cx + half} ${baseY} Z`,
    shadow: p`M${tipX} ${tipY} Q${cx + half * 0.5 + lean} ${midY} ${cx + half} ${baseY} L${cx + half * 0.2} ${baseY} Q${cx + half * 0.1 + lean} ${midY} ${tipX} ${tipY} Z`,
    highlight: p`M${cx - half * 0.68} ${baseY - 5} Q${cx - half * 0.3 + lean} ${midY - 1} ${cx + (tipX - cx) * 0.6 - 0.6} ${tipY + (baseY - tipY) * 0.24}`,
    /** A strip wrapped around the cone between two heights (0 = brim, 1 = tip). */
    band: (from: number, to: number) => {
      const [x0, y0] = edge(-1, from);
      const [x1, y1] = edge(-1, to);
      const [x2] = edge(1, to);
      const [x3] = edge(1, from);
      return p`M${x0} ${y0} L${x1} ${y1} Q${cx} ${y1 + 1.6} ${x2} ${y1} L${x3} ${y0} Q${cx} ${y0 + 1.6} ${x0} ${y0} Z`;
    },
  };
}

export const brim = (c: PartTones, cx: number, y: number, half: number): Layer[] => [
  fill(disc(cx, y, half, 2.9), c.main),
  shade(p`M${cx - half} ${y} C${cx - half * 0.8} ${y + 3.8} ${cx + half * 0.8} ${y + 3.8} ${cx + half} ${y} Q${cx} ${y + 2.4} ${cx - half} ${y} Z`, 0.36),
  line(p`M${cx - half * 0.78} ${y - 0.7} Q${cx - half * 0.4} ${y - 1.7} ${cx} ${y - 1.7}`, c.light, 1.1),
  line(disc(cx, y, half, 2.9), c.dark, 1.5),
];

const buckle = (x: number, y: number, c: PartTones): Layer[] => [
  fill(p`M${x - 2} ${y - 1.8} L${x + 2} ${y - 1.8} L${x + 2} ${y + 1.8} L${x - 2} ${y + 1.8} Z`, c.trim, c.dark, 0.9),
  fill(disc(x, y, 0.7), c.dark),
];

export const HAT_PARTS: Record<HatId, PartRenderer> = toRenderers<HatId>({
  pointy: (c, a) => {
    const { cx, brimY, brimHalf, coneHalf } = hatFrame(a);
    const tipY = Math.max(VIEW_MIN, brimY - 23);
    const hat = cone(cx, brimY, coneHalf, cx + 3, tipY);
    return [
      browShadow(a),
      fill(hat.outline, c.main),
      shade(hat.shadow),
      line(hat.highlight, c.light, 1.4),
      fill(hat.band(0.04, 0.2), c.lining, c.dark, 0.8),
      line(hat.outline, c.dark, 1.6),
      fill(starPath(cx + 0.4, brimY - 9.4, 3.1), c.trim, c.dark, 0.8),
      ...brim(c, cx, brimY, brimHalf),
    ];
  },
  floppy: (c, a) => {
    const { cx, brimY, brimHalf, coneHalf } = hatFrame(a);
    const tipY = Math.max(VIEW_MIN + 3, brimY - 19);
    const shape = p`M${cx - coneHalf} ${brimY} Q${cx - coneHalf * 0.55} ${brimY - 15} ${cx + 3} ${tipY} Q${cx + 11} ${tipY - 1} ${cx + 13} ${tipY + 9} Q${cx + 8} ${tipY + 5} ${cx + 6} ${tipY + 8} Q${cx + coneHalf * 0.75} ${brimY - 6} ${cx + coneHalf} ${brimY} Z`;
    return [
      browShadow(a),
      fill(shape, c.main),
      shade(p`M${cx + 5} ${tipY + 2} Q${cx + 11} ${tipY + 1} ${cx + 13} ${tipY + 9} Q${cx + 8} ${tipY + 5} ${cx + 6} ${tipY + 8} Q${cx + coneHalf * 0.75} ${brimY - 6} ${cx + coneHalf} ${brimY} L${cx + 1.5} ${brimY} Q${cx + 1} ${tipY + 8} ${cx + 5} ${tipY + 2} Z`),
      line(p`M${cx - coneHalf * 0.6} ${brimY - 6} Q${cx - coneHalf * 0.4} ${brimY - 12} ${cx + 1} ${tipY + 3}`, c.light, 1.4),
      shadeLine(p`M${cx - 3.4} ${brimY - 10} Q${cx} ${brimY - 8.4} ${cx + 3} ${brimY - 10}`),
      fill(
        p`M${cx - coneHalf + 0.2} ${brimY - 1} L${cx - coneHalf + 1.2} ${brimY - 5} Q${cx} ${brimY - 3.4} ${cx + coneHalf - 1.4} ${brimY - 5} L${cx + coneHalf - 0.2} ${brimY - 1} Z`,
        c.lining,
        c.dark,
        0.8,
      ),
      line(shape, c.dark, 1.6),
      ...ball(cx + 13, tipY + 10, 2.3, c.trim, c.dark),
      ...brim(c, cx, brimY, brimHalf),
    ];
  },
  tall: (c, a) => {
    const { cx, brimY, brimHalf, coneHalf } = hatFrame(a);
    const tipY = Math.max(VIEW_MIN, brimY - 29);
    const hat = cone(cx, brimY, coneHalf, cx, tipY);
    return [
      browShadow(a),
      fill(hat.outline, c.main),
      fill(hat.band(0.36, 0.48), c.lining),
      fill(hat.band(0.6, 0.7), c.lining),
      shade(hat.shadow),
      line(hat.highlight, c.light, 1.3),
      fill(hat.band(0.04, 0.17), c.trim, c.dark, 0.8),
      line(hat.outline, c.dark, 1.6),
      ...brim(c, cx, brimY, brimHalf - 1),
    ];
  },
  wide: (c, a) => {
    const { cx, brimY, brimHalf, coneHalf } = hatFrame(a);
    const tipY = Math.max(VIEW_MIN, brimY - 17);
    const hat = cone(cx, brimY, coneHalf + 1, cx + 2, tipY);
    return [
      browShadow(a),
      ...brim(c, cx, brimY, Math.min(brimHalf + 5, 21)),
      fill(hat.outline, c.main),
      shade(hat.shadow),
      line(hat.highlight, c.light, 1.4),
      fill(hat.band(0.03, 0.26), c.lining, c.dark, 0.9),
      line(hat.outline, c.dark, 1.6),
      ...buckle(cx, brimY - 2.8, c),
    ];
  },
  hood: (c, a) => {
    const { cx, brimY, brimHalf } = hatFrame(a);
    const half = brimHalf - 0.5;
    const peakY = Math.max(VIEW_MIN, brimY - 16);
    const shape = p`M${cx - half} ${brimY + 6} C${cx - half - 1} ${brimY - 8} ${cx - 5} ${peakY} ${cx + 4} ${peakY} C${cx + 5} ${brimY - 9} ${cx + half + 1} ${brimY - 6} ${cx + half} ${brimY + 6} Q${cx} ${brimY - 5} ${cx - half} ${brimY + 6} Z`;
    const rim = p`M${cx - half + 1} ${brimY + 5} Q${cx} ${brimY - 5.4} ${cx + half - 1} ${brimY + 5}`;
    return [
      browShadow(a),
      fill(shape, c.main),
      shade(p`M${cx + 4} ${peakY} C${cx + 5} ${brimY - 9} ${cx + half + 1} ${brimY - 6} ${cx + half} ${brimY + 6} Q${cx + half * 0.6} ${brimY + 0.4} ${cx + 3} ${brimY - 0.2} Q${cx + 5} ${brimY - 8} ${cx + 4} ${peakY} Z`),
      line(p`M${cx - half + 3} ${brimY - 1} Q${cx - half + 5} ${brimY - 9} ${cx - 2} ${peakY + 4}`, c.light, 1.5),
      shadeLine(p`M${cx - 5} ${brimY - 5} Q${cx - 2} ${brimY - 11} ${cx + 2} ${peakY + 4}`),
      line(shape, c.dark, 1.6),
      line(rim, c.dark, 3.6),
      line(rim, c.trim, 1.8),
    ];
  },
  crown: (c, a) => {
    const { cx, brimY } = hatFrame(a);
    const base = brimY + 1.5;
    const top = base - 12;
    const shape = p`M${cx - 11} ${base - 1} L${cx - 12} ${top + 2} L${cx - 6} ${top + 6.5} L${cx} ${top} L${cx + 6} ${top + 6.5} L${cx + 12} ${top + 2} L${cx + 11} ${base - 1} Q${cx} ${base + 2} ${cx - 11} ${base - 1} Z`;
    return [
      browShadow(a),
      fill(shape, c.main),
      shade(p`M${cx + 6} ${top + 6.5} L${cx + 12} ${top + 2} L${cx + 11} ${base - 1} Q${cx + 7} ${base + 0.6} ${cx + 3} ${base + 0.6} Z M${cx} ${top} L${cx + 6} ${top + 6.5} L${cx + 1} ${top + 7} Z`),
      line(p`M${cx - 10} ${top + 5.6} L${cx - 9.4} ${base - 3.5}`, c.light, 1.4),
      line(p`M${cx - 10.6} ${base - 4.4} Q${cx} ${base - 1.6} ${cx + 10.6} ${base - 4.4}`, c.light, 1),
      line(shape, c.dark, 1.6),
      ...ball(cx, base - 5.6, 2.1, '#EF3E5B', c.dark),
      ...ball(cx - 6.4, base - 4.4, 1.5, '#27C4E8', c.dark, 0.8),
      ...ball(cx + 6.4, base - 4.4, 1.5, '#27C4E8', c.dark, 0.8),
      ...[-12, 0, 12].flatMap((dx) => ball(cx + dx, top + (dx ? 1.6 : -0.4), 1.6, c.trim, c.dark, 0.9)),
    ];
  },
});

/* ── Eyes ─────────────────────────────────────────────────────────────── */

const eyePositions = (a: BodyAnchor) => [a.cx - a.eyeGap, a.cx + a.eyeGap] as const;

const openEye = (c: PartTones, x: number, y: number, rx = 3.6, ry = 3.6, iris = 2): Layer[] => [
  fill(disc(x, y, rx, ry), WHITE),
  shade(p`M${x - rx} ${y} C${x - rx} ${y - ry * 1.3} ${x + rx} ${y - ry * 1.3} ${x + rx} ${y} Q${x} ${y - ry * 0.9} ${x - rx} ${y} Z`, 0.22),
  fill(disc(x + 0.3, y + 0.4, iris), c.main, c.dark, 0.7),
  fill(disc(x + 0.3, y + 0.5, iris * 0.5), c.dark),
  fill(disc(x - 0.5, y - 0.5, 0.75), WHITE),
  line(disc(x, y, rx, ry), c.dark, 1.1),
];

const closedEye = (c: PartTones, x: number, y: number, lift: number): Layer[] => [
  line(p`M${x - 3.2} ${y} Q${x} ${y + lift} ${x + 3.2} ${y}`, c.dark, 2.4),
  line(p`M${x - 3} ${y - 0.2} Q${x} ${y + lift - 0.3} ${x + 3} ${y - 0.2}`, c.main, 1.2),
];

export const EYES_PARTS: Record<EyesId, PartRenderer> = toRenderers<EyesId>({
  round: (c, a) => eyePositions(a).flatMap((x) => openEye(c, x, a.eyeY)),
  dots: (c, a) =>
    eyePositions(a).flatMap((x) => [
      fill(disc(x, a.eyeY, 2.4, 2.8), c.main, c.dark, 0.9),
      fill(disc(x - 0.7, a.eyeY - 1, 0.85), WHITE),
      shine(disc(x + 0.7, a.eyeY + 1.2, 0.55)),
    ]),
  sleepy: (c, a) =>
    eyePositions(a).flatMap((x, i) => {
      const side = i === 0 ? -1 : 1;
      return [
        shade(disc(x, a.eyeY + 0.4, 3.6, 2.6), 0.14),
        ...closedEye(c, x, a.eyeY, 3),
        line(p`M${x + side * 2.8} ${a.eyeY + 0.6} L${x + side * 4.2} ${a.eyeY + 1.6}`, c.dark, 1),
      ];
    }),
  wide: (c, a) =>
    eyePositions(a).flatMap((x) => [
      ...openEye(c, x, a.eyeY, 3.6, 4.6, 1.7),
    ]),
  wink: (c, a) => {
    const [l, r] = eyePositions(a);
    return [...openEye(c, l, a.eyeY), ...closedEye(c, r, a.eyeY + 0.6, -3)];
  },
  stern: (c, a) =>
    eyePositions(a).flatMap((x, i) => {
      const side = i === 0 ? -1 : 1;
      return [
        ...openEye(c, x, a.eyeY + 0.3, 3.3, 3, 1.9),
        line(p`M${x + side * 4} ${a.eyeY - 4.2} L${x - side * 3.2} ${a.eyeY - 1.8}`, c.dark, 2.6),
        shineLine(p`M${x + side * 3.6} ${a.eyeY - 4.4} L${x} ${a.eyeY - 3.2}`, 0.7, 0.35),
      ];
    }),
});

/* ── Mouth ────────────────────────────────────────────────────────────── */

const lip = (c: PartTones, d: string): Layer[] => [line(d, c.dark, 3.2), line(d, c.main, 1.6)];

export const MOUTH_PARTS: Record<MouthId, PartRenderer> = toRenderers<MouthId>({
  smile: (c, { cx, mouthY: y }) => lip(c, p`M${cx - 4.4} ${y - 0.4} Q${cx} ${y + 4.4} ${cx + 4.4} ${y - 0.4}`),
  grin: (c, { cx, mouthY: y }) => {
    const shape = p`M${cx - 5.6} ${y - 1.2} Q${cx} ${y + 0.4} ${cx + 5.6} ${y - 1.2} Q${cx + 4} ${y + 4.6} ${cx} ${y + 4.6} Q${cx - 4} ${y + 4.6} ${cx - 5.6} ${y - 1.2} Z`;
    return [
      fill(shape, c.main),
      shade(p`M${cx - 4.4} ${y + 1.6} Q${cx} ${y + 3.2} ${cx + 4.4} ${y + 1.6} Q${cx + 3} ${y + 4.6} ${cx} ${y + 4.6} Q${cx - 3} ${y + 4.6} ${cx - 4.4} ${y + 1.6} Z`),
      shadeLine(p`M${cx - 2.6} ${y - 0.4} L${cx - 2.2} ${y + 3.6} M${cx} ${y - 0.2} L${cx} ${y + 4.2} M${cx + 2.6} ${y - 0.4} L${cx + 2.2} ${y + 3.6}`, 0.7, 0.5),
      line(shape, c.dark, 1.3),
    ];
  },
  o: (c, { cx, mouthY: y }) => [
    fill(disc(cx, y, 2.8, 3.1), c.main, c.dark, 1.1),
    fill(disc(cx, y + 0.1, 1.5, 1.8), c.dark),
    fill(disc(cx, y + 1.1, 1, 0.7), BLUSH),
  ],
  flat: (c, { cx, mouthY: y }) => lip(c, p`M${cx - 4} ${y} L${cx + 4} ${y}`),
  beard: (c, { cx, mouthY: y }) => {
    const bottom = Math.min(y + 13, VIEW_MAX);
    const shape = p`M${cx - 9.5} ${y - 3.5} Q${cx - 10} ${y + 3} ${cx - 6} ${bottom - 4} Q${cx - 5} ${bottom - 1.5} ${cx - 3} ${bottom - 2.5} Q${cx - 1} ${bottom - 0.6} ${cx + 0.6} ${bottom} Q${cx + 2} ${bottom - 1.4} ${cx + 3} ${bottom - 2.5} Q${cx + 5.4} ${bottom - 1.8} ${cx + 6} ${bottom - 4} Q${cx + 10} ${y + 3} ${cx + 9.5} ${y - 3.5} Q${cx + 5} ${y - 0.6} ${cx} ${y - 1.4} Q${cx - 5} ${y - 0.6} ${cx - 9.5} ${y - 3.5} Z`;
    return [
      fill(shape, c.main),
      { d: p`M${cx + 9.5} ${y - 3.5} Q${cx + 10} ${y + 3} ${cx + 6} ${bottom - 4} Q${cx + 5.4} ${bottom - 1.8} ${cx + 3} ${bottom - 2.5} Q${cx + 2} ${bottom - 1.4} ${cx + 0.6} ${bottom} Q${cx + 6} ${y + 4} ${cx + 9.5} ${y - 3.5} Z`, fill: c.shade },
      shadeLine(p`M${cx - 5} ${y + 2} Q${cx - 4.6} ${y + 5} ${cx - 3} ${bottom - 4} M${cx + 0.4} ${y + 3.4} L${cx + 0.4} ${bottom - 3} M${cx + 4.6} ${y + 2} Q${cx + 4.4} ${y + 5} ${cx + 3.2} ${bottom - 4}`, 0.9, 0.3),
      line(p`M${cx - 7.6} ${y} Q${cx - 7.2} ${y + 3.6} ${cx - 5.6} ${bottom - 5.6}`, c.light, 1.2),
      line(shape, c.dark, 1.4),
      fill(p`M${cx - 2.6} ${y + 0.4} Q${cx} ${y + 3.4} ${cx + 2.6} ${y + 0.4} Z`, '#7A1F3D', c.dark, 0.7),
      fill(
        p`M${cx} ${y - 1.8} Q${cx - 3} ${y - 3.6} ${cx - 7} ${y + 0.6} Q${cx - 3} ${y + 1.8} ${cx} ${y + 0.4} Q${cx + 3} ${y + 1.8} ${cx + 7} ${y + 0.6} Q${cx + 3} ${y - 3.6} ${cx} ${y - 1.8} Z`,
        c.light,
        c.dark,
        0.8,
      ),
    ];
  },
  mustache: (c, { cx, mouthY: y }) => {
    const shape = p`M${cx} ${y - 1.4} Q${cx - 4} ${y - 4.6} ${cx - 7} ${y - 0.4} Q${cx - 8.4} ${y + 0.6} ${cx - 9.6} ${y - 1.4} Q${cx - 9.4} ${y + 3} ${cx - 5.4} ${y + 2.6} Q${cx - 1.6} ${y + 2.4} ${cx} ${y + 0.8} Q${cx + 1.6} ${y + 2.4} ${cx + 5.4} ${y + 2.6} Q${cx + 9.4} ${y + 3} ${cx + 9.6} ${y - 1.4} Q${cx + 8.4} ${y + 0.6} ${cx + 7} ${y - 0.4} Q${cx + 4} ${y - 4.6} ${cx} ${y - 1.4} Z`;
    return [
      fill(shape, c.main),
      shade(p`M${cx} ${y + 0.8} Q${cx + 1.6} ${y + 2.4} ${cx + 5.4} ${y + 2.6} Q${cx + 9.4} ${y + 3} ${cx + 9.6} ${y - 1.4} Q${cx + 6} ${y + 2.6} ${cx} ${y - 0.4} Q${cx - 4} ${y + 1.8} ${cx - 8} ${y + 1} Q${cx - 4} ${y + 3.6} ${cx} ${y + 0.8} Z`),
      line(p`M${cx - 6} ${y - 0.6} Q${cx - 4} ${y - 2.4} ${cx - 2} ${y - 1.4}`, c.light, 0.9),
      line(shape, c.dark, 1.1),
    ];
  },
});

/* ── Staff ────────────────────────────────────────────────────────────── */

function staffFrame(a: BodyAnchor) {
  const top = { x: clamp(a.right + 6, VIEW_MIN + 6, VIEW_MAX - 5), y: clamp(a.shoulderY - 12, VIEW_MIN + 7, VIEW_MAX) };
  const base = { x: a.right - 4, y: Math.min(VIEW_MAX - 1, a.bottom + 4) };
  return { top, base };
}

/** Wooden shaft with grain, plus a collar in the head's trim color. */
function shaft(c: PartTones, a: BodyAnchor, drop = 0): Layer[] {
  const { top, base } = staffFrame(a);
  const y = top.y + drop;
  const d = p`M${base.x} ${base.y} L${top.x} ${y}`;
  const at = (t: number) => [top.x + (base.x - top.x) * t, y + (base.y - y) * t] as const;
  const [cx, cy] = at(0.2);
  return [
    line(d, WOOD_DARK, 3.8),
    line(d, WOOD, 2),
    shineLine(p`M${base.x - 0.5} ${base.y - 2} L${top.x - 0.5} ${y + 2}`, 0.7, 0.45),
    line(p`M${cx - 1.8} ${cy - 0.6} L${cx + 1.8} ${cy + 0.6}`, WOOD_DARK, 3.6),
    line(p`M${cx - 1.6} ${cy - 0.6} L${cx + 1.6} ${cy + 0.6}`, c.trim, 2),
  ];
}

const halo = (c: PartTones, x: number, y: number): Layer => ({ d: disc(x, y, 6.6), fill: c.light, opacity: 0.24 });

export const STAFF_PARTS: Record<StaffId, PartRenderer> = toRenderers<StaffId>({
  orb: (c, a) => {
    const { top: t } = staffFrame(a);
    return [
      halo(c, t.x, t.y),
      ...shaft(c, a, 3),
      ...ball(t.x, t.y, 4.6, c.main, c.dark, 1.5),
      shineLine(p`M${t.x - 1} ${t.y + 2.6} Q${t.x + 2} ${t.y + 2.4} ${t.x + 2.8} ${t.y - 0.2}`, 0.9, 0.5),
      line(p`M${t.x - 4} ${t.y + 3} Q${t.x} ${t.y + 7.4} ${t.x + 4} ${t.y + 3}`, WOOD_DARK, 2),
    ];
  },
  crystal: (c, a) => {
    const { top: t } = staffFrame(a);
    const shape = p`M${t.x} ${t.y - 7} L${t.x + 4} ${t.y - 1.6} L${t.x} ${t.y + 5.4} L${t.x - 4} ${t.y - 1.6} Z`;
    return [
      halo(c, t.x, t.y - 0.4),
      ...shaft(c, a, 4),
      fill(shape, c.main),
      fill(p`M${t.x} ${t.y - 7} L${t.x} ${t.y - 0.6} L${t.x - 4} ${t.y - 1.6} Z`, c.light),
      { d: p`M${t.x} ${t.y - 0.6} L${t.x + 4} ${t.y - 1.6} L${t.x} ${t.y + 5.4} Z`, fill: c.shade },
      line(p`M${t.x - 4} ${t.y - 1.6} L${t.x} ${t.y - 0.6} L${t.x + 4} ${t.y - 1.6} M${t.x} ${t.y - 7} L${t.x} ${t.y + 5.4}`, c.dark, 0.6),
      line(shape, c.dark, 1.4),
    ];
  },
  crook: (c, a) => {
    const { top: t } = staffFrame(a);
    const hook = p`M${t.x} ${t.y + 5} C${t.x + 1} ${t.y - 7.4} ${t.x - 9} ${t.y - 7.4} ${t.x - 8} ${t.y - 0.6} Q${t.x - 7} ${t.y + 2} ${t.x - 5} ${t.y}`;
    return [
      ...shaft(c, a, 4),
      line(hook, c.dark, 4),
      line(hook, c.main, 2.3),
      line(p`M${t.x - 0.8} ${t.y} C${t.x - 1} ${t.y - 5.4} ${t.x - 6} ${t.y - 6} ${t.x - 7.6} ${t.y - 3}`, c.light, 0.9),
    ];
  },
  star: (c, a) => {
    const { top: t } = staffFrame(a);
    return [
      halo(c, t.x, t.y),
      ...shaft(c, a, 3),
      fill(starPath(t.x, t.y, 6), c.main),
      shade(p`M${t.x} ${t.y} L${t.x + 5.6} ${t.y - 1.8} L${t.x + 2.6} ${t.y + 0.9} L${t.x + 3.5} ${t.y + 4.8} L${t.x} ${t.y + 2.7} Z`),
      fill(starPath(t.x - 0.4, t.y - 0.4, 2.6), c.light),
      line(starPath(t.x, t.y, 6), c.dark, 1.3),
    ];
  },
  moon: (c, a) => {
    const { top: t } = staffFrame(a);
    const shape = p`M${t.x + 3} ${t.y - 5.4} C${t.x - 6} ${t.y - 6.4} ${t.x - 6} ${t.y + 6.4} ${t.x + 3} ${t.y + 5.4} C${t.x - 1.4} ${t.y + 2.6} ${t.x - 1.4} ${t.y - 2.6} ${t.x + 3} ${t.y - 5.4} Z`;
    return [
      halo(c, t.x, t.y),
      ...shaft(c, a, 5),
      fill(shape, c.main),
      shade(p`M${t.x - 3.4} ${t.y + 1.6} Q${t.x - 2} ${t.y + 5.6} ${t.x + 3} ${t.y + 5.4} C${t.x - 0.4} ${t.y + 3} ${t.x - 0.8} ${t.y + 1} ${t.x - 0.4} ${t.y - 0.6} Z`),
      line(p`M${t.x - 2.8} ${t.y - 1} Q${t.x - 2} ${t.y - 3.8} ${t.x + 0.2} ${t.y - 4.4}`, c.light, 1),
      line(shape, c.dark, 1.3),
      fill(starPath(t.x + 2.8, t.y, 2.2), c.trim, c.dark, 0.6),
    ];
  },
  branch: (c, a) => {
    const { top: t } = staffFrame(a);
    const twigs = p`M${t.x} ${t.y + 4} L${t.x - 3.4} ${t.y - 2.6} M${t.x} ${t.y + 4} L${t.x + 3} ${t.y - 3}`;
    const leaf = (x: number, y: number, lean: number) => {
      const d = p`M${x} ${y + 3} Q${x - 3.2} ${y - 0.6} ${x + lean} ${y - 4} Q${x + 3.2} ${y - 0.6} ${x} ${y + 3} Z`;
      return [
        fill(d, c.main, c.dark, 1),
        shade(p`M${x} ${y + 3} Q${x + 3.2} ${y - 0.6} ${x + lean} ${y - 4} Z`),
        line(p`M${x} ${y + 2} L${x + lean * 0.6} ${y - 1.8}`, c.light, 0.6),
      ];
    };
    return [
      ...shaft(c, a, 4),
      line(twigs, WOOD_DARK, 3),
      line(twigs, WOOD, 1.4),
      ...leaf(t.x - 3.6, t.y - 3.6, -1),
      ...leaf(t.x + 3, t.y - 4, 1),
      ...leaf(t.x - 0.2, t.y + 0.6, 0),
    ];
  },
});

/* ── Cape ─────────────────────────────────────────────────────────────── */

function capeFrame(a: BodyAnchor, flare = 7, bottom = Math.min(VIEW_MAX, a.bottom + 2)) {
  return {
    a,
    sy: a.shoulderY,
    sx0: a.left + 3,
    sx1: a.right - 3,
    by: bottom,
    bl: Math.max(VIEW_MIN, a.left - flare),
    br: Math.min(VIEW_MAX, a.right + flare),
  };
}

type CapeFrame = ReturnType<typeof capeFrame>;

const capeOutline = (f: CapeFrame, hem = p`L${f.br} ${f.by}`) => {
  const midY = f.sy + (f.by - f.sy) * 0.55;
  return p`M${f.sx1} ${f.sy} Q${f.br - 2.5} ${midY} ${f.br} ${f.by} ` + hem + p` L${f.bl} ${f.by} Q${f.bl + 2.5} ${midY} ${f.sx0} ${f.sy} Z`;
};

/** Cloth folds either side of the body, darkest against it. */
function capeFolds(c: PartTones, f: CapeFrame, hemY = f.by): Layer[] {
  return [-1, 1].flatMap((s) => {
    const shoulder = s < 0 ? f.sx0 : f.sx1;
    const bodyEdge = s < 0 ? f.a.left : f.a.right;
    const corner = s < 0 ? f.bl : f.br;
    const fold = (from: number, to: number) =>
      p`M${shoulder} ${f.sy + 1} L${bodyEdge + (corner - bodyEdge) * from} ${hemY} L${bodyEdge + (corner - bodyEdge) * to} ${hemY} Z`;
    return [
      { d: fold(-0.6, 0.3), fill: c.shade },
      shade(fold(-0.6, 0.02)),
      ...(s > 0 ? [shade(fold(0.66, 1), 0.2)] : [line(p`M${shoulder - 1.6} ${f.sy + 6} Q${corner + 3.4} ${f.sy + (hemY - f.sy) * 0.6} ${corner + 2.2} ${hemY - 3.4}`, c.light, 1.2)]),
    ];
  });
}

const hemTrim = (c: PartTones, f: CapeFrame, y = f.by - 1.6): Layer[] => [
  line(p`M${f.bl + 1.4} ${y} L${f.br - 1.4} ${y}`, c.dark, 3.2),
  line(p`M${f.bl + 1.2} ${y} L${f.br - 1.2} ${y}`, c.trim, 1.7),
];

const plainCape = (c: PartTones, f: CapeFrame): Layer[] => {
  const shape = capeOutline(f);
  return [fill(shape, c.main), ...capeFolds(c, f), ...hemTrim(c, f), line(shape, c.dark, 1.6)];
};

export const CAPE_PARTS: Record<CapeId, PartRenderer> = toRenderers<CapeId>({
  classic: (c, a) => plainCape(c, capeFrame(a)),
  tattered: (c, a) => {
    const f = capeFrame(a);
    const teeth = 8;
    const step = (f.br - f.bl) / teeth;
    const hem = Array.from({ length: teeth - 1 }, (_, i) => {
      const x = f.br - step * (i + 1);
      return p`L${x} ${i % 2 === 0 ? f.by - 5 : f.by - (i % 4 === 1 ? 0 : 1.5)}`;
    }).join(' ');
    const shape = capeOutline(f, hem);
    const patch = f.bl + 5.4;
    return [
      fill(shape, c.main),
      ...capeFolds(c, f, f.by - 5),
      fill(p`M${patch - 1.8} ${f.by - 11} L${patch + 2} ${f.by - 11.6} L${patch + 2.4} ${f.by - 7.4} L${patch - 1.6} ${f.by - 7} Z`, c.lining, c.dark, 0.8),
      line(shape, c.dark, 1.6),
    ];
  },
  long: (c, a) => {
    const f = capeFrame(a, 9, VIEW_MAX);
    const shape = capeOutline(f);
    return [
      fill(shape, c.main),
      ...capeFolds(c, f),
      fill(p`M${f.bl + 1} ${f.by - 5} L${f.br - 1} ${f.by - 5} L${f.br} ${f.by} L${f.bl} ${f.by} Z`, c.lining),
      line(p`M${f.bl + 1.4} ${f.by - 5} L${f.br - 1.4} ${f.by - 5}`, c.trim, 1.4),
      line(shape, c.dark, 1.6),
    ];
  },
  short: (c, a) => {
    const f = capeFrame(a, 5, Math.round(a.shoulderY + (a.bottom - a.shoulderY) * 0.6));
    return plainCape(c, f);
  },
  collar: (c, a) => {
    const f = capeFrame(a);
    return [
      ...plainCape(c, f),
      ...[-1, 1].flatMap((s) => {
        const x = s < 0 ? f.sx0 : f.sx1;
        return [
          fill(p`M${x - s * 6} ${f.sy + 1} Q${x - s * 2} ${f.sy - 4} ${x + s * 4.6} ${f.sy - 10} Q${x + s * 5} ${f.sy - 2} ${x + s * 1} ${f.sy + 5} Z`, c.main, c.dark, 1.6),
          fill(p`M${x - s * 5} ${f.sy + 1} Q${x - s * 1} ${f.sy - 3} ${x + s * 3} ${f.sy - 6.6} Q${x + s * 2.4} ${f.sy - 1} ${x - s * 0.4} ${f.sy + 3} Z`, c.lining),
        ];
      }),
    ];
  },
  starry: (c, a) => {
    const f = capeFrame(a);
    const midY = f.sy + (f.by - f.sy) * 0.55;
    return [
      ...plainCape(c, f),
      fill(starPath(f.bl + 5, f.by - 7, 2.9), c.trim, c.dark, 0.7),
      fill(starPath(f.br - 5, f.by - 8, 2.9), c.trim, c.dark, 0.7),
      shine(disc(f.bl + 6.4, midY - 1, 0.8), 0.9),
      shine(disc(f.br - 6.6, midY - 2, 0.8), 0.9),
      shine(disc(f.br - 3, f.by - 4, 0.6), 0.9),
    ];
  },
});

export const PARTS: { [K in PartKey]: Record<string, PartRenderer> } = {
  body: BODY_PARTS,
  hat: HAT_PARTS,
  eyes: EYES_PARTS,
  mouth: MOUTH_PARTS,
  staff: STAFF_PARTS,
  cape: CAPE_PARTS,
};
