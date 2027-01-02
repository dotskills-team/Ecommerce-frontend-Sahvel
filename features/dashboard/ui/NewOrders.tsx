'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { query, useApi } from '../api';
import type { Order, Page } from '../types';
import { useToast, useWords } from './kit';
import { useMe } from './Shell';

const KEY = 'sahvel-order-sound';
const Waiting = createContext({ count: 0, sound: true, setSound: (_: boolean) => {} });
export const useWaiting = () => useContext(Waiting);

let audio: AudioContext | undefined;
/** Three short notes, made here, so there is no sound file to load. */
export function ring() {
  try {
    audio ??= new AudioContext();
    void audio.resume();
    [660, 880, 1100].forEach((tone, i) => {
      const at = audio!.currentTime + i * 0.18, note = audio!.createOscillator(), loud = audio!.createGain();
      note.frequency.value = tone;
      loud.gain.setValueAtTime(0.0001, at);
      loud.gain.exponentialRampToValueAtTime(0.3, at + 0.02);
      loud.gain.exponentialRampToValueAtTime(0.0001, at + 0.17);
      note.connect(loud).connect(audio!.destination);
      note.start(at);
      note.stop(at + 0.18);
    });
  } catch { /* this device cannot make a sound; the number in the menu still shows */ }
}

/** Looks for new website orders every 30 seconds, on every page of the dashboard. */
export function NewOrders({ children }: { children: React.ReactNode }) {
  const { can } = useMe();
  const { t } = useWords();
  const toast = useToast();
  const [sound, setOn] = useState(true);
  const newest = useRef<string>(undefined);
  const { data, reload } = useApi<Page<Order>>(can('order.manage') ? `/admin/orders${query({ channel: 'web', status: 'new', limit: 1 })}` : null);
  const asks = can('order.manage');
  useEffect(() => { try { setOn(localStorage.getItem(KEY) !== 'off'); } catch { /* private mode */ } }, []);
  useEffect(() => {
    if (!asks) return;
    const timer = setInterval(reload, 30_000);
    return () => clearInterval(timer);
  }, [asks, reload]);
  useEffect(() => {
    if (!data) return;
    const last = data.items[0]?.createdAt ?? '';
    // the first answer only tells what was there already
    if (newest.current !== undefined && last > newest.current) {
      toast(t(`New order: ${data.items[0].no}`, `নতুন অর্ডার এসেছে: ${data.items[0].no}`));
      if (sound) ring();
    }
    if (newest.current === undefined || last > newest.current) newest.current = last;
  }, [data]); // eslint-disable-line react-hooks/exhaustive-deps
  const setSound = (on: boolean) => { setOn(on); if (on) ring(); try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* lasts until the page is closed */ } };
  return <Waiting value={{ count: data?.total ?? 0, sound, setSound }}>{children}</Waiting>;
}
