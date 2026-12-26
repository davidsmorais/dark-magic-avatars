import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { sanitizeWizardAvatar, seededWizardAvatar, withWizardClass, withWizardVariant } from '../src/avatar.js';
import { WIZARD_CLASS_INFO, wizardClassPalette } from '../src/classTheme.js';
import { WizardAvatar } from '../src/WizardAvatar.js';
import { WizardBuilder } from '../src/WizardBuilder.js';
import { WIZARD_CLASSES } from '../src/types.js';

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
});
