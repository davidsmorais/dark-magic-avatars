// Regenerates the README art in assets/ from the built package: `npm run build && npm run assets`.
import { mkdirSync, writeFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { EDIT_ORDER, PART_IDS, PART_LABELS, WIZARD_CLASSES, WizardAvatar, partVariantLabel, seededWizardAvatar, withWizardClass, withWizardVariant } from '../dist/index.js';

const OUT = new URL('../assets/', import.meta.url);
mkdirSync(OUT, { recursive: true });

const FONT = "font-family=\"ui-sans-serif, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif\"";
const MONO = "font-family=\"ui-monospace, SFMono-Regular, Menlo, Consolas, monospace\"";

/** Renders an avatar and re-anchors its root <svg> at (x, y) so it nests inside a larger SVG. */
function nested(avatar, x, y, size) {
  const markup = renderToStaticMarkup(createElement(WizardAvatar, { avatar, size }));
  return markup.replace('<svg ', `<svg x="${x}" y="${y}" `);
}

function write(name, svg) {
  writeFileSync(new URL(name, OUT), svg);
  console.log(`assets/${name}`);
}

const CAST = [
  ['merlin', '#8C15F9'],
  ['morgana', '#EC4899'],
  ['gandalf', '#64748B'],
  ['rincewind', '#EF4444'],
  ['radagast', '#84CC16'],
  ['saruman', '#06B6D4'],
  ['prospero', '#F59E0B'],
  ['zatanna', '#4796E3'],
].map(([seed, accent]) => ({ seed, accent, avatar: seededWizardAvatar(seed, accent) }));

/** The same cast redressed as wizards of each class, rotating wizard -> shaman -> warlock -> oni. */
const CLASS_CAST = CAST.map(({ seed, avatar }, i) => {
  const klass = WIZARD_CLASSES[i % WIZARD_CLASSES.length];
  return { seed, klass, avatar: withWizardClass(avatar, klass) };
});

// Banner -------------------------------------------------------------------
{
  const W = 1280;
  const H = 400;
  const size = 116;
  const stars = Array.from({ length: 70 }, (_, i) => {
    const x = (i * 197.3) % W;
    const y = (i * 89.7) % (H - 40);
    const r = ((i * 7) % 3) * 0.5 + 0.6;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="#fff" opacity="${(0.15 + ((i * 13) % 10) / 25).toFixed(2)}"/>`;
  }).join('');
  // Every other wizard is drawn in 8-bit and the cast rotates through the four
  // classes, so the banner (the repo preview image) shows both styles and every class.
  const lineup = CLASS_CAST.map(({ avatar }, i) => {
    const x = 70 + i * 145;
    const y = 238 + (i % 2 === 0 ? 0 : -18);
    const styled = withWizardVariant(avatar, i % 2 === 0 ? 'vector' : '8bit');
    return `<ellipse cx="${x + size / 2}" cy="${y + size - 6}" rx="40" ry="7" fill="#000" opacity="0.35"/>${nested(styled, x, y, size)}`;
  }).join('');
  // Pixel "8-BIT" badge beside the title, on a 5px grid.
  const GLYPHS = {
    8: ['111', '101', '111', '101', '111'],
    '-': ['000', '000', '111', '000', '000'],
    B: ['110', '101', '110', '101', '110'],
    I: ['111', '010', '010', '010', '111'],
    T: ['111', '010', '010', '010', '010'],
  };
  const badge = (() => {
    const word = '8-BIT';
    const px = 5;
    const advance = 4 * px;
    const w = word.length * advance - px + 28;
    const h = 5 * px + 24;
    const x0 = 712;
    const y0 = 64;
    const dots = [...word]
      .flatMap((ch, i) =>
        GLYPHS[ch].flatMap((row, r) =>
          [...row].map((bit, c) =>
            bit === '1' ? `<rect x="${x0 + 14 + i * advance + c * px}" y="${y0 + 12 + r * px}" width="${px}" height="${px}"/>` : '',
          ),
        ),
      )
      .join('');
    return (
      `<g shape-rendering="crispEdges"><rect x="${x0 + 4}" y="${y0 + 4}" width="${w}" height="${h}" fill="#0B0614"/>` +
      `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#8C15F9"/>` +
      `<rect x="${x0 + 3}" y="${y0 + 3}" width="${w - 6}" height="${h - 6}" fill="none" stroke="#C4B5FD" stroke-width="2"/>` +
      `<g fill="#F5F3FF">${dots}</g></g>`
    );
  })();
  write(
    'banner.svg',
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#1A0B2E"/><stop offset="0.55" stop-color="#2D1155"/><stop offset="1" stop-color="#0F172A"/>
  </linearGradient>
  <radialGradient id="glow" cx="0.5" cy="0.9" r="0.6">
    <stop offset="0" stop-color="#8C15F9" stop-opacity="0.45"/><stop offset="1" stop-color="#8C15F9" stop-opacity="0"/>
  </radialGradient>
</defs>
<rect width="${W}" height="${H}" rx="24" fill="url(#sky)"/>
<rect width="${W}" height="${H}" rx="24" fill="url(#glow)"/>
${stars}
<path d="M1150 52a34 34 0 1 0 34 46a27 27 0 1 1 -34 -46z" fill="#FDE68A" opacity="0.9"/>
<text x="70" y="112" ${FONT} font-size="64" font-weight="800" fill="#F5F3FF" letter-spacing="-1.5">dark-magic-avatars</text>
<text x="72" y="160" ${FONT} font-size="26" fill="#C4B5FD">Composable SVG wizard avatars for React. Four classes, now in 8-bit.</text>
<text x="72" y="200" ${MONO} font-size="20" fill="#A78BFA">npm i dark-magic-avatars</text>
${badge}
${lineup}
</svg>
`,
  );
}

// Seeded lineup --------------------------------------------------------------
// Top row: the demo seeds as classic wizards. Bottom row: the same seeds
// redressed as wizards of each class, so the demo covers every class too.
{
  const size = 96;
  const gap = 24;
  const labelH = 32;
  const W = CAST.length * (size + gap) - gap;
  const H = 2 * (size + labelH);
  const row = (cast, y, label, fontSize = 13) =>
    cast
      .map((entry, i) => {
        const x = i * (size + gap);
        return `${nested(entry.avatar, x, y, size)}<text x="${x + size / 2}" y="${y + size + 22}" text-anchor="middle" ${MONO} font-size="${fontSize}" fill="#8B8B9E">${label(entry)}</text>`;
      })
      .join('');
  const cells =
    row(CAST, 0, ({ seed }) => `'${seed}'`) +
    row(CLASS_CAST, size + labelH, ({ seed, klass }) => `'${seed}'·${klass}`, 10);
  write(
    'seeds.svg',
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Eight seeded wizards, and the same seeds as wizard, shaman, warlock and oni classes">${cells}</svg>\n`,
  );
}

// One strip per part --------------------------------------------------------
const BASE = seededWizardAvatar('merlin', '#8C15F9');
for (const part of EDIT_ORDER) {
  const ids = part === 'body' ? [...PART_IDS.body] : ['none', ...PART_IDS[part]];
  const size = 72;
  const gap = 20;
  const W = ids.length * (size + gap) - gap;
  const cells = ids
    .map((id, i) => {
      const avatar = { ...BASE, [part]: { ...BASE[part], id } };
      const x = i * (size + gap);
      return `${nested(avatar, x, 0, size)}<text x="${x + size / 2}" y="${size + 20}" text-anchor="middle" ${MONO} font-size="12" fill="#8B8B9E">${id}</text>`;
    })
    .join('');
  write(
    `part-${part}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${size + 28}" width="${W}" height="${size + 28}" aria-label="${PART_LABELS[part]} variants">${cells}</svg>\n`,
  );
}

// One sheet per class: its hats on top, its capes below ------------------------
for (const klass of WIZARD_CLASSES.filter((id) => id !== 'wizard')) {
  const size = 96;
  const gap = 36;
  const rowH = size + 34;
  const colors = ['#8C15F9', '#10A37F', '#EF4444', '#4796E3', '#F59E0B', '#EC4899'];
  const dressed = withWizardClass(
    { ...BASE, body: { ...BASE.body, id: 'round' }, mouth: { ...BASE.mouth, id: 'smile' }, staff: { ...BASE.staff, id: 'none' } },
    klass,
  );
  const W = 6 * (size + gap);
  const cells = ['hat', 'cape']
    .flatMap((part, row) =>
      PART_IDS[part].map((id, i) => {
        const other = part === 'hat' ? 'cape' : 'hat';
        const avatar = { ...dressed, [other]: { ...dressed[other], id: 'none' }, [part]: { id, color: colors[i] } };
        const x = i * (size + gap) + gap / 2;
        const y = row * rowH;
        const label = (dy, fill, text) =>
          `<text x="${x + size / 2}" y="${y + size + dy}" text-anchor="middle" ${MONO} font-size="11" fill="${fill}">${text}</text>`;
        return nested(avatar, x, y, size) + label(14, '#8B8B9E', partVariantLabel(klass, part, id)) + label(27, '#A78BFA', `'${id}'`);
      }),
    )
    .join('');
  write(
    `parts-${klass}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${rowH * 2}" width="${W}" height="${rowH * 2}" role="img" aria-label="${klass} hats and capes">${cells}</svg>\n`,
  );
}

// Same wizard, every accent -----------------------------------------------------
{
  const accents = ['#D97757', '#10A37F', '#4796E3', '#8C15F9', '#EC4899', '#EF4444', '#F59E0B', '#06B6D4'];
  const size = 72;
  const gap = 16;
  const W = accents.length * (size + gap) - gap;
  const cells = accents.map((accent, i) => nested(seededWizardAvatar('merlin', accent), i * (size + gap), 0, size)).join('');
  write('accents.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${size}" width="${W}" height="${size}">${cells}</svg>\n`);
}
