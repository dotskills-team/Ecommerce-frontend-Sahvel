'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLang } from '@/components/Lang';
import { Button } from './kit';

/** Shows its content and prints only that. The copy for the printer sits directly in <body>, outside dialogs. */
export function Printable({ children, name, auto }: { children: React.ReactNode; name?: string; auto?: boolean }) {
  const { t } = useLang();
  const [printing, setPrinting] = useState(Boolean(auto));
  useEffect(() => {
    if (!printing) return;
    document.body.classList.add('printing-part');
    const done = () => { document.body.classList.remove('printing-part'); setPrinting(false); };
    window.addEventListener('afterprint', done);
    const timer = setTimeout(() => window.print(), 60);
    return () => { clearTimeout(timer); window.removeEventListener('afterprint', done); document.body.classList.remove('printing-part'); };
  }, [printing]);
  return (
    <>
      {children}
      <Button kind="main" onClick={() => setPrinting(true)}>{name ?? t('Print', 'প্রিন্ট')}</Button>
      {printing && createPortal(<div className="print-only dash">{children}</div>, document.body)}
    </>
  );
}
