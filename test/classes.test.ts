import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { describeWizardAvatar, sanitizeWizardAvatar, seededWizardAvatar, withWizardClass, withWizardVariant } from '../src/avatar.js';
import { CLASS_PARTS } from '../src/classParts.js';
import { CLASS_PART_LABELS, WIZARD_CLASS_INFO, wizardClassPalette } from '../src/classTheme.js';
import { flattenPath } from '../src/layers.js';
import { partColors } from '../src/palette.js';
import { BODY_ANCHORS } from '../src/parts.js';
import { WizardAvatar } from '../src/WizardAvatar.js';
import { WizardBuilder } from '../src/WizardBuilder.js';
import { BODY_IDS, PART_IDS, WIZARD_CLASSES, type WizardAvatar as WizardAvatarData } from '../src/types.js';

const base = seededWizardAvatar('class-test', '#8C15F9');
describe('wizard classes', () => {
  it('keeps existing avatar data as the default Wizard class', () => {
    const clean = sanitizeWizardAvatar(base);
    expect(clean).toStrictEqual(base);
    expect(clean?.class).toBeUndefined();
  });
  it('round-trips each class and rejects unknown class ids', () => {
    for (const id of WIZARD_CLASSES) {
      const avatar = withWizardClass(base, id);
      expect(sanitizeWizardAvatar(JSON.parse(JSON.stringify(avatar)))).toStrictEqual(avatar);
    }
    expect(sanitizeWizardAvatar({ ...base, class: 'necromancer' })).toStrictEqual(base);
  });
  it('removes the class field when switching back to Wizard', () => {
    expect(withWizardClass(withWizardClass(base, 'warlock'), 'wizard')).toStrictEqual(base);
  });
  it('derives distinct skin and costume colours', () => {
    const skins = WIZARD_CLASSES.map((id) => wizardClassPalette(base, id).skin);
    expect(new Set(skins).size).toBe(4);
    expect(wizardClassPalette(base, 'warlock').cape).not.toBe(base.cape.color);
  });
  it('renders every class in both vector and 8-bit styles', () => {
    for (const id of WIZARD_CLASSES) {
      for (const variant of ['vector', '8bit'] as const) {
        const avatar = withWizardVariant(withWizardClass(base, id), variant);
        const markup = renderToStaticMarkup(createElement(WizardAvatar, { avatar, size: 96 }));
        expect(markup).toContain('role="img"');
        expect(markup).toContain('aria-label=');
        expect(markup).toContain(variant === '8bit' ? 'viewBox="0 0 32 32"' : 'viewBox="0 0 64 64"');
      }
    }
  });
  it('shows all four classes in the keyboard-accessible builder picker', () => {
    const markup = renderToStaticMarkup(createElement(WizardBuilder, { value: base, onChange: () => {} }));
    for (const id of WIZARD_CLASSES) expect(markup).toContain('Class: ' + WIZARD_CLASS_INFO[id].label);
    expect(markup.match(/data-part="class"/g)).toHaveLength(1);
    expect(markup.match(/aria-checked="true"/g)?.length).toBe(8);
  });

  const costumed = ['shaman', 'warlock', 'oni'] as const;
  const render = (avatar: WizardAvatarData, variant: 'vector' | '8bit') =>
    renderToStaticMarkup(createElement(WizardAvatar, { avatar, variant, title: 'x' }));

  it('draws a different hat and cape for every id of every class, including none', () => {
    for (const id of costumed) {
      for (const key of ['hat', 'cape'] as const) {
        const ids = ['none', ...PART_IDS[key]];
        expect(new Set(Object.values(CLASS_PART_LABELS[id][key])).size).toBe(PART_IDS[key].length);
        for (const variant of ['vector', '8bit'] as const) {
          const drawings = ids.map((partId) =>
            render({ ...base, class: id, [key]: { id: partId, color: '#4796E3' } } as WizardAvatarData, variant),
          );
          expect(new Set(drawings).size, `${id}/${key}/${variant}`).toBe(ids.length);
        }
      }
    }
  });
  it('lets the saved color through on every class hat', () => {
    for (const id of costumed) {
      for (const hat of PART_IDS.hat) {
        const [red, blue] = ['#EF4444', '#4796E3'].map((color) => render({ ...base, class: id, hat: { id: hat, color } } as WizardAvatarData, 'vector'));
        expect(red, `${id}/${hat}`).not.toBe(blue);
      }
    }
  });
  it('keeps class parts inside the 64x64 viewBox for every body', () => {
    const ink = { ...partColors('#8C15F9'), accent: '#FFC02E', detail: '#E2553D', glow: '#7FF0C0' };
    for (const id of costumed) {
      for (const key of ['hat', 'cape'] as const) {
        for (const [partId, draw] of Object.entries(CLASS_PARTS[id][key])) {
          for (const bodyId of BODY_IDS) {
            // Strokes are centred on the path, so they need room too.
            const reach = draw(ink, BODY_ANCHORS[bodyId]).flatMap((layer) => {
              const pad = layer.stroke ? (layer.width ?? 0) / 2 : 0;
              return flattenPath(layer.d).flat(2).flatMap((n) => [n - pad, n + pad]);
            });
            expect(Math.min(...reach), `${id}/${partId}/${bodyId}`).toBeGreaterThanOrEqual(0);
            expect(Math.max(...reach), `${id}/${partId}/${bodyId}`).toBeLessThanOrEqual(64);
          }
        }
      }
    }
  });
  it('names class parts in descriptions and in the builder', () => {
    const oni: WizardAvatarData = { ...base, class: 'oni', hat: { id: 'floppy', color: '#EF4444' } };
    expect(describeWizardAvatar(oni)).toContain('wild mane');
    expect(describeWizardAvatar({ ...oni, class: undefined })).toContain('floppy hat');
    const markup = renderToStaticMarkup(createElement(WizardBuilder, { value: oni, onChange: () => {} }));
    for (const label of Object.values(CLASS_PART_LABELS.oni.hat)) expect(markup).toContain(`Hat: ${label}`);
  });
});
