import { useSyncExternalStore } from 'react';
import { languageKey, type Language } from '../../content/i18n';

const listeners = new Set<() => void>();
let chosen: Language | null = null;
function read(): Language {
  if (chosen) return chosen;
  try { return localStorage.getItem(languageKey) === 'ru' ? 'ru' : 'en'; } catch { return 'en'; }
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); if (!listeners.size) chosen = null; };
}
export function setLanguage(language: Language) {
  chosen = language;
  try { localStorage.setItem(languageKey, language); } catch { /* The choice still applies to this page. */ }
  listeners.forEach(notify => notify());
}
export const useLanguage = () => useSyncExternalStore(subscribe, read, (): Language => 'en');
