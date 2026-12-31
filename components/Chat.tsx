'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { photo } from '@/lib/asset';
import { answer, hello, type Memory, type Reply } from '@/lib/chat';
import type { ShopInfo } from '@/lib/shop';
import { loadProducts } from '@/lib/products';
import { useLang } from './Lang';

type Said = { id: number; mine: boolean } & Partial<Omit<Reply, 'memory'>>;

/** The shop assistant in the corner. What it says comes from lib/chat.ts. */
export function Chat({ shop }: { shop: ShopInfo }) {
  const { lang, t, of, cash } = useLang();
  const [open, setOpen] = useState(false);
  const [said, setSaid] = useState<Said[]>([]);
  const [waiting, setWaiting] = useState(false);
  const [text, setText] = useState('');
  const memory = useRef<Memory | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const button = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const opened = useRef(false);

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { if (open) loadProducts().catch(() => {}); }, [open]);
  useEffect(() => {
    if (open) input.current?.focus({ preventScroll: true });
    else if (opened.current) button.current?.focus({ preventScroll: true });
    opened.current = open;
  }, [open]);
  // Follow the conversation: a new answer starts at the top of the view if it is long.
  useEffect(() => {
    const box = log.current;
    if (!box || !said.length) return;
    const last = box.querySelector<HTMLElement>('[data-last]');
    box.scrollTop = last && !waiting ? last.offsetTop - box.offsetTop - 12 : box.scrollHeight;
  }, [said, waiting, open]);

  function send(message: string) {
    const clean = message.trim();
    if (!clean || waiting) return;
    setText('');
    setSaid((s) => [...s, { id: s.length + 1, mine: true, text: clean }]);
    setWaiting(true);
    timer.current = setTimeout(async () => {
      const products = await loadProducts().catch(() => null);
      if (!products) {
        setSaid((s) => [...s, { id: s.length + 1, mine: false, text: t('I cannot answer right now. Please try again in a moment.', 'এখন উত্তর দিতে পারছি না। একটু পরে আবার লিখুন।') }]);
        setWaiting(false);
        return;
      }
      const { memory: next, ...reply } = answer(clean, products, memory.current ?? { lang, filter: {}, shown: 0 }, shop);
      memory.current = next;
      setSaid((s) => [...s, { id: s.length + 1, mine: false, ...reply }]);
      setWaiting(false);
    }, 450);
  }

  if (!open) {
    return (
      <button ref={button} className="chat-button" onClick={() => setOpen(true)} aria-label={t('Chat with the shop assistant', 'চ্যাট খুলুন')}>
        <svg viewBox="0 0 24 24" aria-hidden><path d="M5 8h14M5 12h14M5 16h8" /></svg>
      </button>
    );
  }
  const all: Said[] = [{
    id: 0, mine: false, chips: hello[lang],
    text: t('Hello! What are you looking for? You can write in Bangla or English.', 'আসসালামু আলাইকুম! কী ধরনের কাপড় খুঁজছেন? বাংলা বা ইংরেজিতে লিখুন।'),
  }, ...said];
  const question = all.findLastIndex((s) => s.mine);
  return (
    // The hero listens for wheel, touch and keys on the window: what happens in here stays in here.
    <section
      className="chat" role="dialog" aria-label={t('Shop assistant', 'দোকানের সহকারী')}
      onWheel={(e) => e.stopPropagation()} onTouchStart={(e) => e.stopPropagation()} onTouchMove={(e) => e.stopPropagation()}
      onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Escape') setOpen(false); }}
    >
      <div className="chat-top">
        <div>
          <h2>{t('Ask Sahvel', 'Sahvel-কে জিজ্ঞেস করুন')}</h2>
          <p>{t('Automatic replies. Prices are samples for now.', 'উত্তর নিজে নিজে আসে। দাম আপাতত নমুনা।')}</p>
        </div>
        <button onClick={() => setOpen(false)} aria-label={t('Close chat', 'চ্যাট বন্ধ করুন')}><svg viewBox="0 0 24 24" aria-hidden><path d="M5 5l14 14M19 5 5 19" /></svg></button>
      </div>
      <div ref={log} className="chat-log" role="log" tabIndex={0} aria-label={t('Conversation', 'কথোপকথন')}>
        {all.map((s, i) => (
          <div key={s.id} style={{ display: 'contents' }}>
            <p className={s.mine ? 'chat-said mine' : 'chat-said'} data-last={i === question ? '' : undefined}>{s.text}</p>
            {!!s.products?.length && (
              <ul className="chat-pieces">
                {s.products.map((p) => (
                  <li key={p.id}>
                    <Link href={`/product/${p.id}`} onClick={() => { if (matchMedia('(max-width: 600px)').matches) setOpen(false); }}>
                      <img src={photo(p.photos[0])} alt="" style={{ background: p.tint }} />
                      <span className="name">{of(p).name}</span>
                      <span>{cash(p.price)}</span>
                      <span className="note">{p.sizes.join(', ')}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {s.link && <a className="chat-more" href={s.link.href} target="_blank" rel="noopener noreferrer">{s.link.label}</a>}
            {i === all.length - 1 && !!s.chips?.length && (
              <div className="chat-chips">{s.chips.map((c) => <button key={c} onClick={() => { send(c); input.current?.focus({ preventScroll: true }); }}>{c}</button>)}</div>
            )}
          </div>
        ))}
        {waiting && <p className="chat-said chat-wait" aria-label={t('Writing', 'লিখছে')}><i /><i /><i /></p>}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(text); }}>
        <input ref={input} value={text} onChange={(e) => setText(e.target.value)} maxLength={200} placeholder={t('Write a message', 'এখানে লিখুন')} aria-label={t('Your message', 'আপনার মেসেজ')} autoComplete="off" enterKeyHint="send" />
        <button aria-label={t('Send', 'পাঠান')}><svg viewBox="0 0 24 24" aria-hidden><path d="M4 12h15M13 6l6 6-6 6" /></svg></button>
      </form>
    </section>
  );
}
