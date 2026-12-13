'use client';

import { useEffect, useRef } from 'react';

export function ConfirmDialog({ open, title, text, action, danger, onConfirm, onClose }: {
  open: boolean; title: string; text: string; action: string; danger?: boolean; onConfirm: () => void; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open) dialog.current?.showModal(); else dialog.current?.close();
  }, [open]);
  return <dialog ref={dialog} onClose={onClose} onClick={event => { if (event.target === event.currentTarget) onClose(); }} aria-labelledby="confirm-title"
    className="m-auto w-[min(400px,calc(100%-32px))] rounded-card border border-line bg-surface p-0 text-ink shadow-card backdrop:bg-black/60">
    <div className="p-5"><h2 id="confirm-title" className="section-title">{title}</h2><p className="mt-2 text-soft">{text}</p>
      <div className="mt-5 flex justify-end gap-2"><button type="button" className="btn" onClick={onClose}>Cancel</button>
        <button type="button" className="btn btn-primary" style={danger ? { background: '#dc2626' } : undefined} onClick={() => { onConfirm(); onClose(); }}>{action}</button></div></div>
  </dialog>;
}
