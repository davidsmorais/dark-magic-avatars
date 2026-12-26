// Regenerates README galleries from the actual React avatar components.
// Run `npm run previews` (builds first, then runs this script).
// Outputs:
//   preview/classes.svg          combined gallery: every class, vector + 8-bit
//   preview/class-<id>.svg       one card per class (vector + 8-bit), for the README class docs
//   preview/social-preview.svg   1280x640 GitHub social preview artwork
// Rasterize the social preview for GitHub repo settings (Social preview uploads
// take PNG/JPG, not SVG) with e.g. Chrome headless:
//   chrome --headless --screenshot=preview/social-preview.png --window-size=1280,640 preview/social-preview.svg
import { mkdirSync, writeFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { WIZARD_CLASS_INFO, WIZARD_CLASSES, WizardAvatar, seededWizardAvatar, withWizardClass, withWizardVariant } from '../dist/index.js';

const OUT = new URL('../preview/', import.meta.url);
mkdirSync(OUT, { recursive: true });

const FONT = 'font-family="Arial, Helvetica, sans-serif"';
const MONO = 'font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"';
const SKY =
  '<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">' +
  '<stop offset="0" stop-color="#1A0B2E"/><stop offset="0.55" stop-color="#2D1155"/><stop offset="1" stop-color="#0F172A"/>' +
  '</linearGradient></defs>';

function write(name, svg) {
  writeFileSync(new URL(name, OUT), svg.endsWith('\n') ? svg : svg + '\n');
  console.log(`preview/${name}`);
}

/** Renders an avatar and re-anchors its root <svg> at (x, y) so it nests inside a larger SVG. */
function nested(avatar, x, y, size, variant) {
  return renderToStaticMarkup(createElement(WizardAvatar, { avatar, size, variant })).replace(
    '<svg ',
    `<svg x="${x}" y="${y}" `,
  );
}

function stars(W, H, count) {
  return Array.from({ length: count }, (_, i) => {
    const x = ((i * 197.3) % W).toFixed(1);
    const y = ((i * 73.9) % H).toFixed(1);
    const r = (0.5 + (i % 3) * 0.35).toFixed(2);
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="0.22"/>`;
  }).join('');
}

// Combined gallery: one source wizard redressed as each class, vector + 8-bit.
{
  const source = seededWizardAvatar('class-showcase', '#8C15F9');
  const W = 1200;
  const H = 650;
  const xAt = (i) => 82 + i * 280;
  const vector = WIZARD_CLASSES.map((id, i) => {
    const info = WIZARD_CLASS_INFO[id];
    const x = xAt(i);
    return (
      nested(withWizardClass(source, id), x, 175, 140, 'vector') +
      `<text x="${x + 70}" y="340" text-anchor="middle" fill="#F5ECFF" ${FONT} font-size="21" font-weight="700">${info.label}</text>` +
      `<text x="${x + 70}" y="363" text-anchor="middle" fill="#BBA3DE" ${FONT} font-size="12">${info.subtitle}</text>`
    );
  }).join('');
  const pixel = WIZARD_CLASSES.map((id, i) => {
    const x = xAt(i);
    const avatar = withWizardVariant(withWizardClass(source, id), '8bit');
    return (
      nested(avatar, x, 425, 116) +
      `<text x="${x + 58}" y="565" text-anchor="middle" fill="#BBA3DE" ${MONO} font-size="12">${WIZARD_CLASS_INFO[id].label.toUpperCase()}</text>`
    );
  }).join('');
  write(
    'classes.svg',
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Wizard classes in vector and 8-bit styles">${SKY}` +
      `<rect width="100%" height="100%" rx="24" fill="url(#bg)"/>${stars(W, H, 28)}` +
      `<text x="64" y="72" fill="#F4EDFF" ${FONT} font-size="35" font-weight="800">CHOOSE YOUR CLASS</text>` +
      `<text x="66" y="105" fill="#BBA3DE" ${FONT} font-size="13" letter-spacing="3">FOUR IDENTITIES · TWO RENDER STYLES</text>` +
      `<rect x="44" y="135" width="1112" height="255" rx="18" fill="#0C0914" stroke="#5D4778"/>${vector}` +
      `<rect x="44" y="405" width="1112" height="220" rx="18" fill="#0C0914" stroke="#5D4778"/>` +
      `<text x="70" y="431" fill="#D5C1F3" ${FONT} font-size="12" font-weight="700" letter-spacing="2">8-BIT CLASS VARIANTS</text>${pixel}</svg>`,
  );
}

// One card per class: a demo seed dressed as that class, vector beside 8-bit.
const CLASS_DEMO_SEEDS = {
  wizard: ['merlin', '#8C15F9'],
  shaman: ['morgana', '#EC4899'],
  warlock: ['gandalf', '#64748B'],
  oni: ['rincewind', '#EF4444'],
};
const CLASS_DESCRIPTION_LINES = {
  wizard: ['Traditional robes and', 'a pointed hat.'],
  shaman: ['Earthy skin, feathered', 'ritual regalia, charms.'],
  warlock: ['Violet skin, horned hood', 'and a rune-bound cloak.'],
  oni: ['Crimson skin, horned', 'kabuto and kimono armour.'],
};
for (const id of WIZARD_CLASSES) {
  const info = WIZARD_CLASS_INFO[id];
  const [seed, accent] = CLASS_DEMO_SEEDS[id];
  const avatar = withWizardClass(seededWizardAvatar(seed, accent), id);
  const pixelAvatar = withWizardVariant(avatar, '8bit');
  const W = 640;
  const H = 340;
  const description = CLASS_DESCRIPTION_LINES[id]
    .map((line, i) => `<tspan x="432" dy="${i === 0 ? 0 : 22}">${line}</tspan>`)
    .join('');
  write(
    `class-${id}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${info.label} class: ${info.subtitle}, in vector and 8-bit styles">${SKY}` +
      `<rect width="100%" height="100%" rx="20" fill="url(#bg)"/>${stars(W, H, 18)}` +
      `<text x="32" y="48" fill="#F5ECFF" ${FONT} font-size="28" font-weight="800">${info.label.toUpperCase()}</text>` +
      `<text x="32" y="74" fill="#BBA3DE" ${FONT} font-size="14">${info.subtitle} · <tspan ${MONO} font-size="13">'${seed}'</tspan></text>` +
      nested(avatar, 48, 96, 160, 'vector') +
      `<text x="128" y="276" text-anchor="middle" fill="#BBA3DE" ${FONT} font-size="11" font-weight="700" letter-spacing="2">VECTOR</text>` +
      nested(pixelAvatar, 272, 112, 128) +
      `<text x="336" y="276" text-anchor="middle" fill="#BBA3DE" ${FONT} font-size="11" font-weight="700" letter-spacing="2">8-BIT</text>` +
      `<text x="432" y="140" fill="#E9E2F7" ${FONT} font-size="15">${description}</text>` +
      `<text x="432" y="206" fill="#A78BFA" ${MONO} font-size="13">class: '${id}'</text></svg>`,
  );
}

// GitHub social preview: 1280x640, title over one wizard of each class.
{
  const W = 1280;
  const H = 640;
  const size = 172;
  const gap = 56;
  const totalW = WIZARD_CLASSES.length * size + (WIZARD_CLASSES.length - 1) * gap;
  const lineup = WIZARD_CLASSES.map((id, i) => {
    const [seed, accent] = CLASS_DEMO_SEEDS[id];
    const avatar = withWizardClass(seededWizardAvatar(seed, accent), id);
    const x = (W - totalW) / 2 + i * (size + gap);
    const y = 300;
    return (
      `<ellipse cx="${x + size / 2}" cy="${y + size - 8}" rx="58" ry="10" fill="#000" opacity="0.35"/>` +
      nested(avatar, x, y, size, 'vector') +
      `<text x="${x + size / 2}" y="${y + size + 36}" text-anchor="middle" fill="#F5ECFF" ${FONT} font-size="20" font-weight="700">${WIZARD_CLASS_INFO[id].label}</text>`
    );
  }).join('');
  write(
    'social-preview.svg',
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="dark-magic-avatars: a wizard, a shaman, a warlock and an oni">${SKY}` +
      `<rect width="100%" height="100%" fill="url(#bg)"/>${stars(W, H, 48)}` +
      `<text x="640" y="116" text-anchor="middle" fill="#F5F3FF" ${FONT} font-size="64" font-weight="800" letter-spacing="-1.5">dark-magic-avatars</text>` +
      `<text x="640" y="164" text-anchor="middle" fill="#C4B5FD" ${FONT} font-size="27">Composable SVG wizard avatars for React. Four classes, two styles.</text>` +
      `<text x="640" y="210" text-anchor="middle" fill="#A78BFA" ${MONO} font-size="20">npm i dark-magic-avatars</text>${lineup}</svg>`,
  );
}
