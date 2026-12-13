'use client';

import { useSyncExternalStore } from 'react';
import { themeKey } from './theme-script';

export type Theme = 'dark' | 'light';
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
