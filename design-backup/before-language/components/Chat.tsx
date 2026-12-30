'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { photo } from '@/lib/asset';
import { answer, hello, type Memory, type Reply } from '@/lib/chat';
import { money } from '@/lib/money';
import type { Product } from '@/lib/types';

type Said = { id: number; mine: boolean } & Partial<Omit<Reply, 'memory'>>;

const start: Said = {
  id: 0, mine: false,
  text: 'আসসালামু আলাইকুম! কী ধরনের কাপড় খুঁজছেন? You can write in English too.',
  chips: [hello.bn[0], hello.bn[1], hello.en[2], hello.en[3]],
};

/** The shop assistant in the corner. What it says comes from lib/chat.ts. */
export function Chat({ products }: { products: Product[] }) {
  const [open, setOpen] = useState(false);
  const [said, setSaid] = useState<Said[]>([start]);
  const [waiting, setWaiting] = useState(false);
  const [text, setText] = useState('');
  const memory = useRef<Memory>({ lang: 'bn', filter: {}, shown: 0 });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const button = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const opened = useRef(false);

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (open) input.current?.focus({ preventScroll: true });
    else if (opened.current) button.current?.focus({ preventScroll: true });
    opened.current = open;
  }, [open]);
  // Follow the conversation: a new answer starts at the top of the view if it is long.
  useEffect(() => {
    const box = log.current;
    if (!box || said.length < 2) return;
    const last = box.querySelector<HTMLElement>('[data-last]');
    box.scrollTop = last && !waiting ? last.offsetTop - box.offsetTop - 12 : box.scrollHeight;
  }, [said, waiting, open]);

  function send(message: string) {
    const clean = message.trim();
    if (!clean || waiting) return;
    setText('');
    setSaid((s) => [...s, { id: s.length, mine: true, text: clean }]);
    setWaiting(true);
    timer.current = setTimeout(() => {
      const { memory: next, ...reply } = answer(clean, products, memory.current);
      memory.current = next;
      setSaid((s) => [...s, { id: s.length, mine: false, ...reply }]);
      setWaiting(false);
    }, 450);
  }

  if (!open) {
    return (
      <button ref={button} className="chat-button" onClick={() => setOpen(true)} aria-label="Chat with the shop assistant">
        <svg viewBox="0 0 24 24" aria-hidden><path d="M5 8h14M5 12h14M5 16h8" /></svg>
      </button>
    );
  }
  const question = said.findLastIndex((s) => s.mine);
  return (
    // The hero listens for wheel, touch and keys on the window: what happens in here stays in here.
    <section
      className="chat" role="dialog" aria-label="Shop assistant"
      onWheel={(e) => e.stopPropagation()} onTouchStart={(e) => e.stopPropagation()} onTouchMove={(e) => e.stopPropagation()}
      onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Escape') setOpen(false); }}
    >
      <div className="chat-top">
        <div>
          <h2>Ask Sahvel</h2>
          <p>Automatic replies. Prices are samples for now.</p>
        </div>
        <button onClick={() => setOpen(false)} aria-label="Close chat"><svg viewBox="0 0 24 24" aria-hidden><path d="M5 5l14 14M19 5 5 19" /></svg></button>
      </div>
      <div ref={log} className="chat-log" role="log" tabIndex={0} aria-label="Conversation">
        {said.map((s, i) => (
          <div key={s.id} style={{ display: 'contents' }}>
            <p className={s.mine ? 'chat-said mine' : 'chat-said'} data-last={i === question ? '' : undefined}>{s.text}</p>
            {!!s.products?.length && (
              <ul className="chat-pieces">
                {s.products.map((p) => (
                  <li key={p.id}>
                    <Link href={`/product/${p.id}`} onClick={() => { if (matchMedia('(max-width: 600px)').matches) setOpen(false); }}>
                      <img src={photo(p.photos[0])} alt="" style={{ background: p.tint }} />
                      <span className="name">{p.name}</span>
                      <span>{money(p.price)}</span>
                      <span className="note">{p.sizes.join(', ')}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {s.link && <a className="chat-more" href={s.link.href} target="_blank" rel="noopener noreferrer">{s.link.label}</a>}
            {i === said.length - 1 && !!s.chips?.length && (
              <div className="chat-chips">{s.chips.map((c) => <button key={c} onClick={() => { send(c); input.current?.focus({ preventScroll: true }); }}>{c}</button>)}</div>
            )}
          </div>
        ))}
        {waiting && <p className="chat-said chat-wait" aria-label="Writing"><i /><i /><i /></p>}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(text); }}>
        <input ref={input} value={text} onChange={(e) => setText(e.target.value)} maxLength={200} placeholder="বাংলা বা English-এ লিখুন" aria-label="Your message" autoComplete="off" enterKeyHint="send" />
        <button aria-label="Send"><svg viewBox="0 0 24 24" aria-hidden><path d="M4 12h15M13 6l6 6-6 6" /></svg></button>
      </form>
    </section>
  );
}
