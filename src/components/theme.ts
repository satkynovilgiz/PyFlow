'use client';

import { useSyncExternalStore } from 'react';

export type Theme = 'dark' | 'light';
export const themeKey = 'pyflow-theme';
// Runs before the first paint so a saved light theme never flashes dark.
export const themeScript = `try{if(localStorage.getItem('${themeKey}')==='light')document.documentElement.dataset.theme='light'}catch{}`;

const listeners = new Set<() => void>();
const read = (): Theme => document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export function setTheme(theme: Theme) {
  if (theme === 'light') document.documentElement.dataset.theme = 'light';
  else delete document.documentElement.dataset.theme;
  try { localStorage.setItem(themeKey, theme); } catch { /* The theme still applies to this visit. */ }
  listeners.forEach(notify => notify());
}
export const useTheme = () => useSyncExternalStore(subscribe, read, (): Theme => 'dark');
