'use client';

import type { KeyboardEvent, ReactNode } from 'react';

export function Tabs<T extends string>({ label, id, tabs, value, onChange }: { label: string; id: string; tabs: { key: T; label: ReactNode }[]; value: T; onChange: (key: T) => void }) {
  function move(event: KeyboardEvent<HTMLDivElement>) {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    const next = (tabs.findIndex(tab => tab.key === value) + step + tabs.length) % tabs.length;
    onChange(tabs[next].key);
    const buttons = event.currentTarget.querySelectorAll('button');
    buttons[next].focus();
  }
  return <div role="tablist" aria-label={label} onKeyDown={move} className="flex min-w-0 overflow-x-auto [scrollbar-width:none]">{tabs.map(tab =>
    <button key={tab.key} type="button" role="tab" id={`${id}-tab-${tab.key}`} aria-selected={value === tab.key} aria-controls={`${id}-panel`} tabIndex={value === tab.key ? 0 : -1}
      onClick={() => onChange(tab.key)} className="tab -outline-offset-2">{tab.label}</button>)}</div>;
}
