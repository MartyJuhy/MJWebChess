import type { PieceSet } from '../components/pieces';
import type { Language } from '../i18n';

export interface Preferences {
  theme: 'wood' | 'green' | 'jungle';
  pieceSet: PieceSet;
  language: Language;
}

export const DEFAULTS: Preferences = { theme: 'wood', pieceSet: 'classic', language: 'en' };
const KEY = 'mjwebchess.preferences';

export function loadLocal(): Preferences {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return DEFAULTS;
  }
}

export function saveLocal(preferences: Preferences) {
  try {
    localStorage.setItem(KEY, JSON.stringify(preferences));
  } catch {
    // úložiště může být zakázané; nastavení pak platí jen do zavření stránky
  }
}
