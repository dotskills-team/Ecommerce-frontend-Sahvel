'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createContext, useContext, useEffect, useState } from 'react';
import { LangButton } from '@/components/Lang';
import { Logo } from '@/components/Logo';
import { Modal } from '@/components/Modal';
import type { Me } from '@/lib/backend';
import { api } from '../api';
import { menu } from '../nav';
import { role } from '../words';
import { NewOrders, useWaiting } from './NewOrders';
import { Button, Check, Dialog, Field, Form, ToastProvider, useAction, useWords } from './kit';

const MeContext = createContext<Me | null>(null);
export function useMe() {
  const me = useContext(MeContext);
  if (!me) throw new Error('useMe must be used inside Shell');
  return { me, can: (permission: string) => me.permissions.includes(permission) };
}

/** Shows its content only to those who may use it; the backend checks again. */
export function Needs({ permission, children }: { permission: string; children: React.ReactNode }) {
  const { can } = useMe();
  const { t } = useWords();
  return can(permission) ? children : <p className="empty-note">{t('Your account may not see this page.', 'এই পেজ দেখার অনুমতি আপনার নেই।')}</p>;
}

function Menu({ onGo }: { onGo?: () => void }) {
  const { can } = useMe();
  const { w, t, num } = useWords();
  const { count } = useWaiting();
  const path = usePathname();
  return (
    <nav className="side-menu">
      {menu.map((group) => {
        const items = group.items.filter((i) => !i.needs || can(i.needs));
        return items.length > 0 && (
          <div key={group.name.en}>
            <p>{w(group.name)}</p>
            {items.map((i) => (
              <Link key={i.href} href={i.href} onClick={onGo} aria-current={path === i.href ? 'page' : undefined}>
                <svg viewBox="0 0 24 24" aria-hidden><path d={i.icon} /></svg>{w(i.name)}{i.href === '/dashboard/orders' && count > 0 && <b className="menu-count" aria-label={t(`${count} new`, `${num(count)}টি নতুন`)}>{num(count)}</b>}
              </Link>
            ))}
          </div>
        );
      })}
    </nav>
  );
}

function Account() {
  const { me, can } = useMe();
  const { t, w } = useWords();
  const { sound, setSound } = useWaiting();
  const [open, setOpen] = useState(false);
  const { busy, error, run } = useAction();
  return (
    <>
      <button className="account" onClick={() => setOpen(true)}><strong>{me.name}</strong><small>{w(role[me.role])}</small></button>
      {open && (
        <Dialog title={me.name} onClose={() => setOpen(false)}>
          <Form save={t('Change password', 'পাসওয়ার্ড বদলান')} busy={busy} error={error} onSave={async (v) => { if (await run(() => api('POST', '/auth/password', { current: v.text('current'), next: v.text('next') }))) setOpen(false); }}>
            <Field label={t('Current password', 'এখনকার পাসওয়ার্ড')} name="current" type="password" autoComplete="current-password" required />
            <Field label={t('New password', 'নতুন পাসওয়ার্ড')} name="next" type="password" autoComplete="new-password" minLength={10} required hint={t('At least 10 characters', 'অন্তত ১০ অক্ষর')} />
          </Form>
          {can('order.manage') && <Check label={t('Ring when a website order comes in', 'ওয়েবসাইটে নতুন অর্ডার এলে আওয়াজ দিন')} checked={sound} onChange={(e) => setSound(e.target.checked)} />}
          <Button onClick={() => run(async () => { await api('POST', '/auth/logout'); window.location.assign('/dashboard/login'); }, null)}>{t('Log out', 'লগ আউট')}</Button>
        </Dialog>
      )}
    </>
  );
}

export function Shell({ me, children }: { me: Me; children: React.ReactNode }) {
  const { t } = useWords();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  return (
    <MeContext value={me}>
      <ToastProvider>
       <NewOrders>
        <div className={`dash shell${path === '/dashboard/pos' ? ' at-pos' : ''}`}>
          <aside className="side"><Link href="/dashboard" className="side-logo"><Logo /></Link><Menu /></aside>
          <div className="top">
            <button className="menu-button" onClick={() => setOpen(true)} aria-label={t('Menu', 'মেনু')}><i /><i /></button>
            <Link href="/dashboard" className="top-logo"><Logo /></Link>
            <a className="btn quiet" href="/" target="_blank">{t('See website', 'ওয়েবসাইট দেখুন')}</a>
            <LangButton /><Account />
          </div>
          <main className="work">{children}</main>
          <Modal open={open} onClose={() => setOpen(false)} label={t('Menu', 'মেনু')} className="dash side-drawer">
            <Button kind="quiet" onClick={() => setOpen(false)}>{t('Close', 'বন্ধ করুন')}</Button><Menu onGo={() => setOpen(false)} />
          </Modal>
        </div>
       </NewOrders>
      </ToastProvider>
    </MeContext>
  );
}
