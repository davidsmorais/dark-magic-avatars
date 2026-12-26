import type { WizardAvatar, WizardClass } from './types.js';

export interface WizardClassPalette {
  skin: string;
  hat: string;
  cape: string;
  accent: string;
  detail: string;
  shadow: string;
  glow: string;
}

export const WIZARD_CLASS_INFO: Record<WizardClass, { label: string; subtitle: string; description: string }> = {
  wizard: {
    label: 'Wizard',
    subtitle: 'The classic spellcaster',
    description: 'Traditional robes, bright spellcraft and a familiar pointed hat.',
  },
  shaman: {
    label: 'Shaman',
    subtitle: 'Voodoo keeper',
    description: 'Earthy skin, feathered ritual regalia, charms and carved-bone details.',
  },
  warlock: {
    label: 'Warlock',
    subtitle: 'Dark magic',
    description: 'Dusky violet skin, a horned shadow hood and a rune-bound cloak.',
  },
  oni: {
    label: 'Oni',
    subtitle: 'Japanese demon mage',
    description: 'Crimson skin, an ornate horned kabuto and layered kimono armour.',
  },
};

const cleanHex = (value: string): string => /^#[0-9a-f]{6}$/i.test(value) ? value : '#8C15F9';

function blend(source: string, target: string, amount: number): string {
  const a = cleanHex(source);
  const b = cleanHex(target);
  const channel = (offset: number) => {
    const from = parseInt(a.slice(offset, offset + 2), 16);
    const to = parseInt(b.slice(offset, offset + 2), 16);
    return Math.round(from + (to - from) * amount).toString(16).padStart(2, '0');
  };
  return `#${channel(1)}${channel(3)}${channel(5)}`.toUpperCase();
}

/**
 * A class remaps the chosen base colours into a coherent skin-and-costume palette.
 * Blending keeps the user's saved swatches meaningful instead of discarding them.
 */
export function wizardClassPalette(avatar: Pick<WizardAvatar, 'body' | 'hat' | 'cape'>, wizardClass: WizardClass = 'wizard'): WizardClassPalette {
  if (wizardClass === 'shaman') {
    return {
      skin: blend(avatar.body.color, '#657C4D', 0.64),
      hat: blend(avatar.hat.color, '#B47B42', 0.58),
      cape: blend(avatar.cape.color, '#285A4F', 0.68),
      accent: '#D8B56D', detail: '#A64E3D', shadow: '#172F2B', glow: '#9CCB78',
    };
  }
  if (wizardClass === 'warlock') {
    return {
      skin: blend(avatar.body.color, '#6F5C83', 0.67),
      hat: blend(avatar.hat.color, '#24172F', 0.82),
      cape: blend(avatar.cape.color, '#21162F', 0.84),
      accent: '#A987F7', detail: '#6E42A6', shadow: '#100B1A', glow: '#D2B7FF',
    };
  }
  if (wizardClass === 'oni') {
    return {
      skin: blend(avatar.body.color, '#C2474B', 0.68),
      hat: blend(avatar.hat.color, '#382630', 0.78),
      cape: blend(avatar.cape.color, '#772B3A', 0.72),
      accent: '#D9A647', detail: '#F0D8B5', shadow: '#241923', glow: '#FFB5A0',
    };
  }
  return {
    skin: avatar.body.color,
    hat: avatar.hat.color,
    cape: avatar.cape.color,
    accent: '#E8D8FF', detail: '#C4B5FD', shadow: '#24143B', glow: '#FFFFFF',
  };
}
