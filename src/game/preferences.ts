import type { PieceSet } from '../components/pieces';
import type { Language } from '../i18n';

export interface Preferences {
  theme: 'wood' | 'green' | 'metal';
  pieceSet: PieceSet;
  language: Language;
  sound: boolean;
}

export const DEFAULTS: Preferences = { theme: 'wood', pieceSet: 'wood', language: 'cs', sound: true };
const KEY = 'mjwebchess.preferences';

export function loadLocal(): Preferences {
  try {
    const saved = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
    // dřívější motiv "jungle" nahradil "metal"
    return saved.theme === 'jungle' ? { ...saved, theme: 'metal' } : saved;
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
