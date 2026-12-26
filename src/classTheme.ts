import { blendColor as blend } from './palette.js';
import type { CapeId, HatId, PartKey, WizardAvatar, WizardClass } from './types.js';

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
    description: 'Earthy skin, feathers, antlers and totem masks over beaded and leafy cloaks.',
  },
  warlock: {
    label: 'Warlock',
    subtitle: 'Dark magic',
    description: 'Dusky violet skin, horned hoods and soulfire crowns over rune-bound cloaks.',
  },
  oni: {
    label: 'Oni',
    subtitle: 'Japanese demon mage',
    description: 'Crimson skin, horned helmets and wild manes over haori, armour and drums.',
  },
};

/**
 * Every class has its own hats and capes. They share the saved ids, so an avatar keeps its
 * picks when it changes class: `pointy` is a feather crown on a shaman and a kabuto on an oni.
 */
export const CLASS_PART_LABELS: Record<
  Exclude<WizardClass, 'wizard'>,
  { hat: Record<HatId, string>; cape: Record<CapeId, string> }
> = {
  shaman: {
    hat: { pointy: 'feather crown', floppy: 'beast pelt', tall: 'totem mask', wide: 'straw hat', hood: 'skull headdress', crown: 'antler wreath' },
    cape: { classic: 'beaded mantle', tattered: 'leaf cloak', long: 'feather cloak', short: 'fringed poncho', collar: 'fur mantle', starry: 'spirit cloak' },
  },
  warlock: {
    hat: { pointy: 'horned hood', floppy: 'ram horns', tall: 'obsidian spire', wide: 'evil eye hat', hood: 'cultist cowl', crown: 'soulfire crown' },
    cape: { classic: 'rune cloak', tattered: 'shredded shroud', long: 'tentacle cloak', short: 'bat wings', collar: 'vampire collar', starry: 'void cloak' },
  },
  oni: {
    hat: { pointy: 'horned kabuto', floppy: 'wild mane', tall: 'eboshi', wide: 'kasa', hood: 'shinobi hood', crown: 'demon crown' },
    cape: { classic: 'haori', tattered: 'flame jinbaori', long: 'wave robe', short: 'straw mino', collar: 'sode armour', starry: 'thunder drums' },
  },
};

/** Display name of a part variant for a class. Parts a class doesn't redraw keep their own id. */
export function partVariantLabel(wizardClass: WizardClass, part: PartKey, id: string): string {
  if (wizardClass === 'wizard' || (part !== 'hat' && part !== 'cape')) return id;
  return (CLASS_PART_LABELS[wizardClass][part] as Record<string, string>)[id] ?? id;
}

/**
 * A class remaps the chosen base colours into a coherent skin-and-costume palette.
 * Blending keeps the user's saved swatches meaningful instead of discarding them.
 */
export function wizardClassPalette(avatar: Pick<WizardAvatar, 'body' | 'hat' | 'cape'>, wizardClass: WizardClass = 'wizard'): WizardClassPalette {
  if (wizardClass === 'shaman') {
    return {
      skin: blend(avatar.body.color, '#6FA34E', 0.6),
      hat: blend(avatar.hat.color, '#C9762F', 0.5),
      cape: blend(avatar.cape.color, '#1C8271', 0.55),
      accent: '#F2C14E', detail: '#E2553D', shadow: '#172F2B', glow: '#7FF0C0',
    };
  }
  if (wizardClass === 'warlock') {
    return {
      skin: blend(avatar.body.color, '#9473C4', 0.64),
      hat: blend(avatar.hat.color, '#41206B', 0.62),
      cape: blend(avatar.cape.color, '#3A1763', 0.6),
      accent: '#B98CFF', detail: '#E0409F', shadow: '#100B1A', glow: '#8CFF7A',
    };
  }
  if (wizardClass === 'oni') {
    return {
      skin: blend(avatar.body.color, '#E0484A', 0.7),
      hat: blend(avatar.hat.color, '#4A2348', 0.55),
      cape: blend(avatar.cape.color, '#A3243F', 0.55),
      accent: '#FFC02E', detail: '#F0D8B5', shadow: '#241923', glow: '#FF7A2F',
    };
  }
  return {
    skin: avatar.body.color,
    hat: avatar.hat.color,
    cape: avatar.cape.color,
    accent: '#E8D8FF', detail: '#C4B5FD', shadow: '#24143B', glow: '#FFFFFF',
  };
}
