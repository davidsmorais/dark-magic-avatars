// Regenerates README galleries from the actual React avatar components.
import { mkdirSync, writeFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { WizardAvatar, seededWizardAvatar, withWizardClass, withWizardVariant } from '../dist/index.js';

const OUT = new URL('../preview/', import.meta.url);
mkdirSync(OUT, { recursive: true });
const classes = ['wizard', 'shaman', 'warlock', 'oni'];
const labels = { wizard:'Wizard', shaman:'Shaman', warlock:'Warlock', oni:'Oni' };
const subtitles = { wizard:'Classic spellcaster', shaman:'Voodoo keeper', warlock:'Dark magic', oni:'Japanese demon mage' };
const source = seededWizardAvatar('class-showcase', '#8C15F9');

function nested(avatar, x, y, size, variant) {
  return renderToStaticMarkup(createElement(WizardAvatar, { avatar, size, variant }))
    .replace('<svg ', `<svg x="${x}" y="${y}" `);
}
const W=1200,H=650;
const xAt=i=>82+i*280;
const vector=classes.map((id,i)=>{
  const x=xAt(i), avatar=withWizardClass(source,id);
  return nested(avatar,x,175,140,'vector')+
    `<text x="${x+70}" y="340" text-anchor="middle" fill="#F5ECFF" font-family="Arial,sans-serif" font-size="21" font-weight="700">${labels[id]}</text>`+
    `<text x="${x+70}" y="363" text-anchor="middle" fill="#BBA3DE" font-family="Arial,sans-serif" font-size="12">${subtitles[id]}</text>`;
}).join('');
const pixel=classes.map((id,i)=>{
  const x=xAt(i), avatar=withWizardVariant(withWizardClass(source,id),'8bit');
  return nested(avatar,x,425,116)+`<text x="${x+58}" y="565" text-anchor="middle" fill="#BBA3DE" font-family="ui-monospace,monospace" font-size="12">${labels[id].toUpperCase()}</text>`;
}).join('');
const stars=Array.from({length:28},(_,i)=>`<circle cx="${(i*197.3)%W}" cy="${(i*73.9)%H}" r="${.5+(i%3)*.35}" fill="#fff" opacity=".22"/>`).join('');
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Wizard classes in vector and 8-bit styles"><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#100B1B"/><stop offset=".55" stop-color="#1D1230"/><stop offset="1" stop-color="#101426"/></linearGradient></defs><rect width="100%" height="100%" rx="24" fill="url(#bg)"/>${stars}<text x="64" y="72" fill="#F4EDFF" font-family="Arial,sans-serif" font-size="35" font-weight="800">CHOOSE YOUR CLASS</text><text x="66" y="105" fill="#BBA3DE" font-family="Arial,sans-serif" font-size="13" letter-spacing="3">FOUR IDENTITIES · TWO RENDER STYLES</text><rect x="44" y="135" width="1112" height="255" rx="18" fill="#0C0914" stroke="#5D4778"/>${vector}<rect x="44" y="405" width="1112" height="220" rx="18" fill="#0C0914" stroke="#5D4778"/><text x="70" y="431" fill="#D5C1F3" font-family="Arial,sans-serif" font-size="12" font-weight="700" letter-spacing="2">8-BIT CLASS VARIANTS</text>${pixel}</svg>`;
writeFileSync(new URL('classes.svg', OUT), svg);
console.log('preview/classes.svg');
