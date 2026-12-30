'use client';

import { useEffect, useRef } from 'react';

type Props = { open: boolean; onClose: () => void; label: string; className: string; children: React.ReactNode };

/** Native <dialog>: focus trap, Escape and backdrop come from the browser. */
export function Modal({ open, onClose, label, className, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (open && !d?.open) {
      d?.showModal();
      d?.querySelector<HTMLInputElement>('input[type=search]')?.focus();
    }
    if (!open && d?.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className={className} aria-label={label} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      {open && children}
    </dialog>
  );
}
