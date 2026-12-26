<p align="center">
  <img src="https://raw.githubusercontent.com/davidsmorais/dark-magic-avatars/main/assets/logo.png" alt="Dark Magic Avatars logo: a bearded wizard in a purple crescent-moon hat conjuring purple flame inside a green rune circle" width="300">
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/davidsmorais/dark-magic-avatars/main/assets/banner.svg" alt="dark-magic-avatars: a row of eight avatars rotating through the wizard, shaman, warlock and oni classes under a night sky, vector and 8-bit side by side" width="100%">
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/dark-magic-avatars"><img src="https://img.shields.io/npm/v/dark-magic-avatars?color=8C15F9" alt="npm version"></a>
  <a href="https://bundlephobia.com/package/dark-magic-avatars"><img src="https://img.shields.io/bundlephobia/minzip/dark-magic-avatars?color=8C15F9" alt="bundle size"></a>
  <a href="https://github.com/davidsmorais/dark-magic-avatars/actions/workflows/ci.yml"><img src="https://github.com/davidsmorais/dark-magic-avatars/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <img src="https://img.shields.io/npm/l/dark-magic-avatars?color=8C15F9" alt="MIT license">
</p>

Give every user, bot or AI agent their own little wizard. Six bodies, six hats, six pairs of eyes, six mouths, six staffs and six capes. Every part except the body can be switched off, and each one takes its own color. That's over 100,000 shape combinations before colors come in. The output is a crisp 64×64 SVG, or the same wizard as 32×32 pixel art with `variant="8bit"`. Four classes (wizard, shaman, warlock, oni) redress the same saved parts with their own skin and costume palette. React is the only dependency, and it renders on the server.

Extracted from [gitmoire](https://github.com/dark-magic-studios/gitmoire), where each AI coding agent gets a wizard.

```bash
npm install dark-magic-avatars
```

## A wizard per seed

Hand it any string (a user id, an email, an agent name) and you get the same wizard every time. The second argument is the accent color for the hat and cape.

```tsx
import { WizardAvatar, seededWizardAvatar } from 'dark-magic-avatars';

<WizardAvatar avatar={seededWizardAvatar('merlin', '#8C15F9')} size={96} />
```

<p align="center">
  <img src="https://raw.githubusercontent.com/davidsmorais/dark-magic-avatars/main/assets/seeds.svg" alt="Eight seeded wizards labelled merlin, morgana, gandalf, rincewind, radagast, saruman, prospero and zatanna, and the same seeds below redressed as wizard, shaman, warlock and oni classes">
</p>

The top row is the demo seeds as classic wizards. The bottom row is the same eight seeds redressed as wizards of each class, rotating wizard → shaman → warlock → oni, so a seed demo covers every class too. `withWizardClass(seededWizardAvatar(seed), klass)` gets you a classed seed in one call.

Same seed, different accent. Brand your wizards and keep their faces:

<p align="center">
  <img src="https://raw.githubusercontent.com/davidsmorais/dark-magic-avatars/main/assets/accents.svg" alt="The merlin wizard repeated in eight accent colors">
</p>

## Wizard classes

Choose a class to transform the wizard's skin, headwear and clothing without changing saved part selections. The class is part of the avatar JSON (`avatar.class`); existing avatars without a `class` property continue to render as the original Wizard, and `withWizardClass(avatar, 'wizard')` removes the field again for backwards-compatible JSON.

Switching class never touches your part picks: body shape, eyes, mouth and staff stay exactly as saved. What changes is the outfit layer on top:

- **Skin, hat and cape colors are remapped** through a per-class palette that blends your saved colors toward the class look, so a purple wizard and a purple oni start from the same swatch but land in different places. `wizardClassPalette(avatar, klass)` returns the derived `skin`, `hat`, `cape`, `accent`, `detail`, `shadow` and `glow` colors.
- **The class outfit replaces the ordinary hat and cape**, and stays visible even when the hat or cape part is switched off. The saved hat/cape colors still feed the palette blend.
- **Class details are added** on the torso and face: beads and charms, runes and a pendant, tusks, face paint marks.
- The `wizard` class adds no outfit layer at all. It is the original look, with your colors untouched.

| Class | Theme | What changes |
| --- | --- | --- |
| `wizard` | Classic spellcaster | The original appearance. No remap, no outfit layer. |
| `shaman` | Voodoo keeper | Earthy green skin, feathered headdress, beaded mantle and ritual charms. |
| `warlock` | Dark magic | Dusky violet skin, horned shadow hood, rune pendant and a dark cloak. |
| `oni` | Japanese demon mage | Crimson skin, horned kabuto, layered kimono armour and tusks. |

```tsx
import { WizardAvatar, seededWizardAvatar, withWizardClass } from 'dark-magic-avatars';

const wizard = seededWizardAvatar('merlin');
const oni = withWizardClass(wizard, 'oni');
<WizardAvatar avatar={oni} size={96} />

// Every class from any seed, in either style:
const cast = (['wizard', 'shaman', 'warlock', 'oni'] as const).map((klass) =>
  withWizardClass(seededWizardAvatar('merlin'), klass),
);
```

Or set the class inline in the avatar JSON:

```tsx
const shaman: WizardAvatar = {
  v: 1,
  class: 'shaman', // optional; leave out for the Wizard class
  body: { id: 'ghost', color: '#E2E8F0' },
  hat: { id: 'crown', color: '#F59E0B' },
  eyes: { id: 'wink', color: '#1E293B' },
  mouth: { id: 'mustache', color: '#64748B' },
  staff: { id: 'moon', color: '#06B6D4' },
  cape: { id: 'starry', color: '#4796E3' },
};
```

`WizardBuilder` includes a keyboard-accessible **Class** picker with live previews of all four classes. Classes work in vector and 8-bit styles, combine freely with `variant="8bit"`, and the selected class is preserved when randomizing or resetting the rest of the avatar. `sanitizeWizardAvatar` keeps a valid `class` and drops unknown ones (back to Wizard), and `describeWizardAvatar` prefixes the class, for example "oni round wizard with floppy hat".

<p align="center">
  <img src="https://raw.githubusercontent.com/davidsmorais/dark-magic-avatars/main/preview/classes.svg" alt="Wizard, Shaman, Warlock and Oni class renders in vector and 8-bit styles" width="100%">
</p>

### The classes up close

One preview per class, vector beside 8-bit:

**Wizard** (`'wizard'`, the default): the classic spellcaster. Your parts and colors render as saved, in both styles.

<p align="center">
  <img src="https://raw.githubusercontent.com/davidsmorais/dark-magic-avatars/main/preview/class-wizard.svg" alt="'merlin' seed as Wizard class in vector and 8-bit styles" width="560">
</p>

**Shaman** (`'shaman'`): earthy skin blended toward green-brown, a feathered headdress in place of the hat, a beaded mantle, face paint and charms. The voodoo keeper.

<p align="center">
  <img src="https://raw.githubusercontent.com/davidsmorais/dark-magic-avatars/main/preview/class-shaman.svg" alt="'morgana' seed as Shaman class in vector and 8-bit styles" width="560">
</p>

**Warlock** (`'warlock'`): dusky violet skin, a horned shadow hood with pale horns, a rune pendant and forehead mark, and a dark rune-bound cloak. Dark magic.

<p align="center">
  <img src="https://raw.githubusercontent.com/davidsmorais/dark-magic-avatars/main/preview/class-warlock.svg" alt="'gandalf' seed as Warlock class in vector and 8-bit styles" width="560">
</p>

**Oni** (`'oni'`): crimson skin, an ornate horned kabuto with a gold crest, layered kimono armour, a sash and tusks. The Japanese demon mage.

<p align="center">
  <img src="https://raw.githubusercontent.com/davidsmorais/dark-magic-avatars/main/preview/class-oni.svg" alt="'rincewind' seed as Oni class in vector and 8-bit styles" width="560">
</p>

The 1280×640 repo social preview artwork (one wizard of each class) lives in [`preview/social-preview.svg`](preview/social-preview.svg), with a rasterized [`preview/social-preview.png`](preview/social-preview.png) alongside it for GitHub's social preview upload, which takes PNG/JPG rather than SVG. Regenerate all of these with `npm run previews`.

## 8-bit mode

Every part has a pixel-art twin. The same avatar is drawn on a 32×32 grid with one-pixel outlines and a highlight, so a wizard keeps its face when it switches styles.

The style can be saved with the wizard, so users can pick it themselves. Set `variant: '8bit'` on the avatar and every `<WizardAvatar>` that draws it goes pixel. `WizardBuilder` has a **Style** row for this.

```tsx
import { WizardAvatar, seededWizardAvatar, withWizardVariant } from 'dark-magic-avatars';

const pixelMerlin = withWizardVariant(seededWizardAvatar('merlin', '#8C15F9'), '8bit');
<WizardAvatar avatar={pixelMerlin} size={96} />
```

To force a style no matter what was saved, for example a retro theme, pass the `variant` prop instead:

```tsx
<WizardAvatar avatar={wizard} size={96} variant="8bit" />
```

<p align="center">
  <img src="https://raw.githubusercontent.com/davidsmorais/dark-magic-avatars/main/assets/8bit.svg" alt="The eight seeded wizards drawn as vector art on top and as 8-bit pixel art below">
</p>

Pixels are drawn as SVG paths with `shape-rendering="crispEdges"`, so they stay sharp at any size. Multiples of 32 (32, 64, 96, 128…) keep every pixel the same width.

## The wardrobe

Each part has six variants. Everything but the body also has `none`.

**Body:** `body.id`

<img src="https://raw.githubusercontent.com/davidsmorais/dark-magic-avatars/main/assets/part-body.svg" alt="Body variants: round, tall, pear, squat, ghost, drop">

**Hat:** `hat.id`

<img src="https://raw.githubusercontent.com/davidsmorais/dark-magic-avatars/main/assets/part-hat.svg" alt="Hat variants: none, pointy, floppy, tall, wide, hood, crown">

**Eyes:** `eyes.id`

<img src="https://raw.githubusercontent.com/davidsmorais/dark-magic-avatars/main/assets/part-eyes.svg" alt="Eye variants: none, round, dots, sleepy, wide, wink, stern">

**Mouth:** `mouth.id`

<img src="https://raw.githubusercontent.com/davidsmorais/dark-magic-avatars/main/assets/part-mouth.svg" alt="Mouth variants: none, smile, grin, o, flat, beard, mustache">

**Staff:** `staff.id`

<img src="https://raw.githubusercontent.com/davidsmorais/dark-magic-avatars/main/assets/part-staff.svg" alt="Staff variants: none, orb, crystal, crook, star, moon, branch">

**Cape:** `cape.id`

<img src="https://raw.githubusercontent.com/davidsmorais/dark-magic-avatars/main/assets/part-cape.svg" alt="Cape variants: none, classic, tattered, long, short, collar, starry">

## Dress one by hand

An avatar is plain JSON, so you can store it in a database, in `localStorage` or in a URL. Colors are `#RRGGBB`. Three-tone shading derives highlights and shadows from each main colour; the original colour remains stored in the avatar data.

```tsx
import { WizardAvatar } from 'dark-magic-avatars';

const wizard: WizardAvatar = {
  v: 1,
  body: { id: 'ghost', color: '#E2E8F0' },
  hat: { id: 'crown', color: '#F59E0B' },
  eyes: { id: 'wink', color: '#1E293B' },
  mouth: { id: 'mustache', color: '#64748B' },
  staff: { id: 'moon', color: '#06B6D4' },
  cape: { id: 'starry', color: '#4796E3' },
  variant: '8bit', // optional; leave out for vector art
};

<WizardAvatar avatar={wizard} size={48} title="Your wizard" />
```

`WizardAvatar` props:

| Prop        | Type               | Default | |
| ----------- | ------------------ | ------- | - |
| `avatar`    | `WizardAvatar`     | —       | The wizard to draw. |
| `size`      | `number \| string` | `64`    | Width and height; any CSS length works. |
| `title`     | `string`           | auto    | Accessible name. Defaults to a description like "round wizard with pointy hat, orb staff". |
| `className` | `string`           | —       | Passed to the root `<svg>`. |
| `variant`   | `'vector' \| '8bit'` | the avatar's | Forces an art style. Without it, the avatar's own `variant` is used (vector if unset). |

## Let users build their own

`WizardBuilder` is a controlled editor with a live preview, Randomize and Reset buttons, a Style row (vector or 8-bit), a keyboard-navigable radio group per part (arrow keys, Home, End), color swatches and a hex input. Randomize and Reset keep the chosen style.

```tsx
import { useState } from 'react';
import { WizardBuilder, seededWizardAvatar } from 'dark-magic-avatars';
import 'dark-magic-avatars/builder.css';

function WizardEditor({ userId }: { userId: string }) {
  const [wizard, setWizard] = useState(() => seededWizardAvatar(userId));
  return <WizardBuilder value={wizard} onChange={setWizard} seed={userId} />;
}
```

| Prop          | Default                | |
| ------------- | ---------------------- | - |
| `value`       | —                      | Current avatar. |
| `onChange`    | —                      | Called with the next avatar. |
| `seed`        | `'wizard'`             | What Reset goes back to. |
| `accent`      | `#8C15F9`              | Hat and cape color used by Reset. |
| `colors`      | `WIZARD_COLOR_CHOICES` | Swatches offered for every part. |
| `previewSize` | `112`                  | Size of the large preview. `0` hides it. |
| `name`        | `'Wizard'`             | Used in the preview's accessible name. |
| `variant`     | —                      | Forces one art style and hides the Style row. |
| `className`   | —                      | Added to the root element. |

The stylesheet is optional. Without it you get bare markup with `wa-*` class names to style however you like. With it, theme the builder through CSS variables on `.wa-builder`: `--wa-accent`, `--wa-border`, `--wa-surface`, `--wa-surface-hover` and `--wa-radius`.

## Store safely

Saved avatars come back from places you don't control. `sanitizeWizardAvatar` turns untrusted input into a valid wizard. Unknown part ids and bad colors fall back to defaults, `class` is kept only when it is one of `'wizard' | 'shaman' | 'warlock' | 'oni'` (otherwise the avatar renders as a Wizard), `variant` is kept only when it is `'8bit'`, and anything without `v: 1` returns `undefined`, so you can fall back to something else.

```ts
import { sanitizeWizardAvatar, seededWizardAvatar } from 'dark-magic-avatars';

const wizard =
  sanitizeWizardAvatar(JSON.parse(localStorage.getItem('wizard') ?? 'null')) ?? seededWizardAvatar(user.id);
```

## Render on the server

Rendering touches no browser APIs, so it works in RSC, SSR, edge functions and build scripts. This README's images come from [`scripts/render-assets.mjs`](scripts/render-assets.mjs) (banner, seeds, parts, accents) and [`scripts/render-previews.mjs`](scripts/render-previews.mjs) (class gallery, per-class previews, social preview artwork):

```tsx
import { renderToStaticMarkup } from 'react-dom/server';

const svg = renderToStaticMarkup(<WizardAvatar avatar={wizard} size={128} />);
const pixelSvg = renderToStaticMarkup(<WizardAvatar avatar={wizard} size={128} variant="8bit" />);
```

## API

| Export | |
| ------ | - |
| `WizardAvatar` | Component, and the avatar type of the same name. |
| `WizardBuilder` | Editor component. |
| `seededWizardAvatar(seed, accent?)` | Deterministic wizard for a string. |
| `randomWizardAvatar(rng?)` | Random wizard. Pass your own `() => number` for reproducible results. |
| `sanitizeWizardAvatar(value)` | Untrusted input → `WizardAvatar \| undefined`. |
| `withWizardClass(avatar, class)` | Copy an avatar into another class; `'wizard'` removes the optional field for backwards-compatible JSON. |
| `WIZARD_CLASSES` `WizardClass` `WIZARD_CLASS_INFO` | Built-in class ids and display descriptions. |
| `wizardClassPalette(avatar, class)` | Derived skin and costume palette for a class. |
| `withWizardVariant(avatar, variant)` | Copy of the avatar in another art style. `'vector'` removes the field. |
| `describeWizardAvatar(avatar)` | Short description, used as the default `aria-label`. |
| `DEFAULT_WIZARD_AVATAR` | The default wizard. |
| `BODY_IDS` `HAT_IDS` `EYES_IDS` `MOUTH_IDS` `STAFF_IDS` `CAPE_IDS` `PART_IDS` | Variant lists. |
| `WIZARD_COLOR_CHOICES` `WIZARD_ACCENT_CHOICES` `WIZARD_TONE_CHOICES` | Built-in palettes. |
| `shadeColor` `partColors` `normalizeHexDraft` `sanitizeHexColor` | Color helpers. |
| `PARTS` `BODY_ANCHORS` | Raw part renderers, for drawing your own compositions. |
| `WIZARD_AVATAR_VARIANTS` | `['vector', '8bit']`, for building your own style toggle. |
| `drawPixelWizard(avatar)` | Draws an avatar onto a `PixelCanvas`. Call `.toPaths()` for `{ color, d }[]` on a 32×32 grid. |
| `PIXEL_PARTS` `PixelCanvas` `PIXEL_GRID` | Raw 8-bit part renderers and the canvas they draw on. |
| `ellipseMask` `polygonMask` `unionMask` | Shape helpers for writing your own 8-bit parts. |
| `pixelInk` `tintColor` | Main, outline and highlight colors for an 8-bit part. |

ESM only. Requires React 17 or newer.

## License

MIT © David Morais
