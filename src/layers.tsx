import type { ReactElement } from 'react';
import { polygonMask, type PixelCanvas } from './pixel.js';
import { partColors } from './palette.js';

/**
 * One painted shape in 64×64 space. A list of layers can be drawn as smooth SVG paths or
 * snapped onto the 8-bit canvas, so a part only has to be described once.
 */
export interface Layer {
  /** Absolute M / L / Q / C / Z commands only, so the 8-bit renderer can flatten it. */
  d: string;
  fill?: string;
  stroke?: string;
  width?: number;
  opacity?: number;
  /** Shading and texture too small for the 32×32 grid; skipped in 8-bit. */
  fine?: boolean;
}

/** Violet-tinted shadow, so shaded areas shift in hue instead of only going grey. */
export const SHADOW = '#1B0838';
const LIGHT = '#FFF6DC';

const round = (value: number) => String(Math.round(value * 100) / 100);

/** Tagged template for path data that rounds every interpolated number to two decimals. */
export const p = (parts: TemplateStringsArray, ...values: number[]): string =>
  parts.reduce((path, part, i) => path + part + (i < values.length ? round(values[i]) : ''), '');

export const disc = (cx: number, cy: number, rx: number, ry = rx): string => {
  const kx = rx * 0.5523;
  const ky = ry * 0.5523;
  return (
    p`M${cx - rx} ${cy} C${cx - rx} ${cy - ky} ${cx - kx} ${cy - ry} ${cx} ${cy - ry} C${cx + kx} ${cy - ry} ${cx + rx} ${cy - ky} ${cx + rx} ${cy} ` +
    p`C${cx + rx} ${cy + ky} ${cx + kx} ${cy + ry} ${cx} ${cy + ry} C${cx - kx} ${cy + ry} ${cx - rx} ${cy + ky} ${cx - rx} ${cy} Z`
  );
};

/** Lower-right crescent of an ellipse, used for its shaded side. */
export const crescent = (cx: number, cy: number, rx: number, ry = rx): string => {
  const at = (deg: number, scale = 1) => {
    const rad = (deg * Math.PI) / 180;
    return [cx + rx * scale * Math.cos(rad), cy + ry * scale * Math.sin(rad)] as const;
  };
  const outer = Array.from({ length: 12 }, (_, i) => at(-40 + i * 15));
  const [ex, ey] = at(48, 0.92);
  const [sx, sy] = outer[0];
  return `${outer.map(([x, y], i) => `${i ? 'L' : 'M'}${round(x)} ${round(y)}`).join(' ')} ${p`Q${ex} ${ey} ${sx} ${sy} Z`}`;
};

export const diamond = (x: number, y: number, r: number): string => p`M${x} ${y - r} L${x + r} ${y} L${x} ${y + r} L${x - r} ${y} Z`;

export function starPath(cx: number, cy: number, r: number): string {
  const points: string[] = [];
  for (let i = 0; i < 10; i += 1) {
    const radius = i % 2 === 0 ? r : r * 0.45;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    points.push(`${(cx + radius * Math.cos(angle)).toFixed(2)} ${(cy + radius * Math.sin(angle)).toFixed(2)}`);
  }
  return `M ${points.join(' L ')} Z`;
}

export const fill = (d: string, color: string, stroke?: string, width = 1.4): Layer => ({ d, fill: color, stroke, width });
export const line = (d: string, stroke: string, width = 1.4): Layer => ({ d, stroke, width });
export const fine = (layer: Layer): Layer => ({ ...layer, fine: true });
export const shade = (d: string, opacity = 0.28): Layer => ({ d, fill: SHADOW, opacity, fine: true });
export const shadeLine = (d: string, width = 1.1, opacity = 0.35): Layer => ({ d, stroke: SHADOW, width, opacity, fine: true });
export const shine = (d: string, opacity = 0.42): Layer => ({ d, fill: LIGHT, opacity, fine: true });
export const shineLine = (d: string, width = 1.2, opacity = 0.5): Layer => ({ d, stroke: LIGHT, width, opacity, fine: true });

/** A ball with a shaded side and a glint. */
export const ball = (x: number, y: number, r: number, color: string, stroke: string, width = 1): Layer[] => [
  fill(disc(x, y, r), color, stroke, width),
  shade(crescent(x, y, r)),
  shine(disc(x - r * 0.35, y - r * 0.4, r * 0.26), 0.8),
];

export const renderLayers = (layers: readonly Layer[]): ReactElement => (
  <>
    {layers.map((layer, i) => (
      <path
        key={i}
        d={layer.d}
        fill={layer.fill ?? 'none'}
        opacity={layer.opacity}
        {...(layer.stroke
          ? { stroke: layer.stroke, strokeWidth: layer.width, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
          : {})}
      />
    ))}
  </>
);

type Point = readonly [number, number];

/** Flattens path data into one polyline per subpath. */
export function flattenPath(d: string): Point[][] {
  const paths: Point[][] = [];
  let points: Point[] = [];
  for (const [, command, args] of d.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
    const n = (args.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
    if (command === 'M') {
      points = [[n[0], n[1]]];
      paths.push(points);
      // Extra pairs after a move are implicit line commands.
      for (let i = 2; i + 1 < n.length; i += 2) points.push([n[i], n[i + 1]]);
    } else if (command === 'L') {
      for (let i = 0; i + 1 < n.length; i += 2) points.push([n[i], n[i + 1]]);
    } else if (command === 'Z') {
      points.push(points[0]);
    } else {
      const size = command === 'Q' ? 4 : 6;
      for (let i = 0; i + size <= n.length; i += size) {
        const [x0, y0] = points[points.length - 1];
        const c = n.slice(i, i + size);
        for (let step = 1; step <= 8; step += 1) {
          const t = step / 8;
          const u = 1 - t;
          points.push(
            command === 'Q'
              ? [u * u * x0 + 2 * u * t * c[0] + t * t * c[2], u * u * y0 + 2 * u * t * c[1] + t * t * c[3]]
              : [
                  u ** 3 * x0 + 3 * u * u * t * c[0] + 3 * u * t * t * c[2] + t ** 3 * c[4],
                  u ** 3 * y0 + 3 * u * u * t * c[1] + 3 * u * t * t * c[3] + t ** 3 * c[5],
                ],
          );
        }
      }
    }
  }
  return paths;
}

/** Draws layers on the 32×32 canvas, leaving out the ones marked `fine`. */
export function paintLayers(canvas: PixelCanvas, layers: readonly Layer[]): void {
  for (const layer of layers) {
    if (layer.fine) continue;
    for (const points of flattenPath(layer.d)) {
      if (layer.fill) {
        const { shade: shadeColor, light } = partColors(layer.fill);
        canvas.shape(
          polygonMask(points),
          { main: layer.fill, dark: layer.stroke ?? layer.fill, shade: shadeColor, light },
          layer.stroke ? 'auto' : false,
        );
      } else if (layer.stroke) {
        for (let i = 1; i < points.length; i += 1) {
          canvas.line(points[i - 1][0], points[i - 1][1], points[i][0], points[i][1], layer.stroke);
        }
      }
    }
  }
}
