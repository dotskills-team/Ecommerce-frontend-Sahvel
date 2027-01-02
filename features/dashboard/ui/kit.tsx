'use client';

import { createContext, useCallback, useContext, useId, useMemo, useState } from 'react';
import { useLang } from '@/components/Lang';
import { Modal } from '@/components/Modal';
import { photo } from '@/lib/asset';
import type { ApiError } from '../api';
import type { Words } from '../types';
import { errorText } from '../words';

/* messages at the bottom of the screen */
type Toast = { id: number; text: string; bad?: boolean };
const ToastContext = createContext<(text: string, bad?: boolean) => void>(() => {});
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [list, setList] = useState<Toast[]>([]);
  const show = useCallback((text: string, bad?: boolean) => {
    const id = Date.now() + Math.random();
    setList((l) => [...l.slice(-2), { id, text, bad }]);
    setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), bad ? 6000 : 2500);
  }, []);
  return (
    <ToastContext value={show}>
      {children}
      {/* a popover-less live region; dialogs show their own errors, because they cover this */}
      <div className="toasts" role="status">{list.map((t) => <p key={t.id} className={t.bad ? 'bad' : ''}>{t.text}</p>)}</div>
    </ToastContext>
  );
}
export const useToast = () => useContext(ToastContext);

/** Runs a change once at a time, says what happened, and keeps the error for the form. */
export function useAction() {
  const { lang, t } = useLang();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run = useCallback(async (work: () => Promise<unknown>, done: string | null = t('Saved', 'সেভ হয়েছে')) => {
    setBusy(true);
    setError('');
    try {
      await work();
      if (done) toast(done);
      return true;
    } catch (e) {
      const text = errorText(e as ApiError, lang);
      setError(text);
      toast(text, true);
      return false;
    } finally {
      setBusy(false);
    }
  }, [lang, t, toast]);
  return { busy, error, run, setError };
}

export function useWords() {
  const { lang, t, cash } = useLang();
  return useMemo(() => {
    const locale = lang === 'bn' ? 'bn-BD' : 'en-GB';
    const zone = 'Asia/Dhaka';
    return {
      lang, t, cash,
      w: (text?: Words) => text?.[lang] ?? '',
      num: (n: number) => new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-IN').format(n),
      date: (d?: string) => (d ? new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: zone }).format(new Date(d)) : ''),
      time: (d?: string) => (d ? new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: zone }).format(new Date(d)) : ''),
    };
  }, [lang]); // eslint-disable-line react-hooks/exhaustive-deps
}
export const today = (back = 0) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(Date.now() - back * 86_400_000);

export function Head({ title, children }: { title: string; children?: React.ReactNode }) {
  return <header className="head"><h1>{title}</h1>{children && <div className="head-actions">{children}</div>}</header>;
}

type ButtonProps = React.ComponentProps<'button'> & { kind?: 'main' | 'plain' | 'quiet' };
export const Button = ({ kind = 'plain', className = '', type = 'button', ...rest }: ButtonProps) => <button type={type} className={`btn ${kind} ${className}`} {...rest} />;

type FieldProps = Omit<React.ComponentProps<'input'>, 'name'> & { label: string; name?: string; hint?: string; as?: 'textarea' };
export function Field({ label, hint, as, className = '', ...rest }: FieldProps) {
  const id = useId();
  const props = { id, 'aria-describedby': hint ? `${id}h` : undefined, ...rest };
  return (
    <div className={`field ${className}`}>
      <label htmlFor={id}>{label}{rest.required && <b aria-hidden> *</b>}</label>
      {as === 'textarea' ? <textarea rows={3} {...(props as unknown as React.ComponentProps<'textarea'>)} /> : <input inputMode={rest.type === 'number' ? 'numeric' : undefined} {...props} />}
      {hint && <small id={`${id}h`}>{hint}</small>}
    </div>
  );
}
export function Select({ label, children, className = '', ...rest }: React.ComponentProps<'select'> & { label: string }) {
  const id = useId();
  return <div className={`field ${className}`}><label htmlFor={id}>{label}</label><select id={id} {...rest}>{children}</select></div>;
}
export function Check({ label, ...rest }: React.ComponentProps<'input'> & { label: string }) {
  return <label className="check"><input type="checkbox" {...rest} /><span>{label}</span></label>;
}
/** Saves at once when it is pressed; for a tick in a form use Check. */
export function Switch({ on, label, text, ...rest }: Omit<React.ComponentProps<'button'>, 'children'> & { on: boolean; label: string; text: string }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} className="switch" {...rest}><i aria-hidden /><span>{text}</span></button>;
}
export function Tabs<K extends string>({ value, onChange, items }: { value: K; onChange: (k: K) => void; items: [K, string][] }) {
  return <div className="tabbar">{items.map(([k, name]) => <button key={k} type="button" aria-pressed={k === value} onClick={() => onChange(k)}>{name}</button>)}</div>;
}
export type Range = { from: string; to: string };
/** From day, to day. Empty = no limit. */
export function Dates({ value, onChange }: { value: Range; onChange: (r: Range) => void }) {
  const { t } = useLang();
  const quick: [string, string, string][] = [[t('Today', 'আজ'), today(), today()], [t('7 days', '৭ দিন'), today(6), today()], [t('30 days', '৩০ দিন'), today(29), today()]];
  return (
    <>
      <Field label={t('From day', 'কোন দিন থেকে')} type="date" value={value.from} max={value.to || undefined} onChange={(e) => onChange({ ...value, from: e.target.value })} />
      <Field label={t('To day', 'কোন দিন পর্যন্ত')} type="date" value={value.to} min={value.from || undefined} onChange={(e) => onChange({ ...value, to: e.target.value })} />
      <div className="chips">
        {quick.map(([name, from, to]) => <button type="button" key={name} className="chip" aria-pressed={value.from === from && value.to === to} onClick={() => onChange({ from, to })}>{name}</button>)}
        {(value.from || value.to) && <button type="button" className="chip" onClick={() => onChange(anyDay)}>{t('All days', 'সব দিন')}</button>}
      </div>
    </>
  );
}
export const anyDay: Range = { from: '', to: '' };
/** Typed the wrong way round: both are swapped, so the list is never an error. */
export const inOrder = ({ from, to }: Range): Range => (from && to && from > to ? { from: to, to: from } : { from, to });
export const Badge = ({ tone = '', children }: { tone?: '' | 'red' | 'dark' | 'line'; children: React.ReactNode }) => <span className={`badge ${tone && `is-${tone}`}`}>{children}</span>;

export function Dialog({ title, onClose, wide, children }: { title: string; onClose: () => void; wide?: boolean; children: React.ReactNode }) {
  const { t } = useLang();
  return (
    <Modal open onClose={onClose} label={title} className={`dash sheet${wide ? ' wide-sheet' : ''}`}>
      <div className="sheet-head"><h2>{title}</h2><Button kind="quiet" onClick={onClose} aria-label={t('Close', 'বন্ধ করুন')}>✕</Button></div>
      <div className="sheet-body">{children}</div>
    </Modal>
  );
}

/** A form in a dialog. `read` gives the fields as text; numbers are read with `num`. */
export type Values = { text: (name: string) => string; num: (name: string) => number; on: (name: string) => boolean };
export function Form({ children, onSave, save, busy, error }: { children: React.ReactNode; onSave: (v: Values) => void; save: string; busy: boolean; error?: string }) {
  return (
    <form className="form" onSubmit={(e) => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      const text = (name: string) => String(data.get(name) ?? '').trim();
      onSave({ text, num: (name) => Math.round(Number(text(name) || 0)), on: (name) => data.has(name) });
    }}>
      {children}
      {error && <p className="error" role="alert">{error}</p>}
      <Button kind="main" type="submit" disabled={busy}>{save}</Button>
    </form>
  );
}

type Column<T> = { name: string; cell: (row: T) => React.ReactNode; right?: boolean; main?: boolean };
/** A table on wide screens, cards on phones. */
export function Table<T>({ rows, columns, id, onOpen, empty, loading }: { rows?: T[]; columns: Column<T>[]; id: (row: T) => string; onOpen?: (row: T) => void; empty: string; loading?: boolean }) {
  const { t } = useLang();
  if (!rows) return <p className="empty-note">{loading ? t('Loading…', 'আসছে…') : t('Could not load this.', 'দেখানো যায়নি।')}</p>;
  if (!rows.length) return <p className="empty-note">{empty}</p>;
  return (
    <div className="table" aria-busy={loading}>
      <table>
        <thead><tr>{columns.map((c, i) => <th key={i} className={c.right ? 'right' : ''}>{c.name || <span className="sr">{t('Actions', 'কাজ')}</span>}</th>)}</tr></thead>
        <tbody>
          {rows.map((row) => (
            <tr key={id(row)} className={onOpen ? 'can-open' : ''} onClick={onOpen && ((e) => { if (!(e.target as Element).closest('button, a')) onOpen(row); })}>
              {columns.map((c, i) => (
                <td key={i} data-name={c.name} className={`${c.right ? 'right' : ''} ${c.main ? 'main-cell' : ''}`}>
                  {c.main && onOpen ? <button type="button" className="row-link" onClick={() => onOpen(row)}>{c.cell(row)}</button> : c.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function Pager({ data, onPage }: { data?: { page: number; pages: number; total: number }; onPage: (p: number) => void }) {
  const { t, num } = useWords();
  if (!data || data.pages < 2) return null;
  return (
    <nav className="pager" aria-label={t('Pages', 'পাতা')}>
      <Button disabled={data.page <= 1} onClick={() => onPage(data.page - 1)}>{t('Back', 'আগের')}</Button>
      <span>{num(data.page)} / {num(data.pages)}</span>
      <Button disabled={data.page >= data.pages} onClick={() => onPage(data.page + 1)}>{t('Next', 'পরের')}</Button>
    </nav>
  );
}

export const Thumb = ({ src, tint, alt = '' }: { src?: string; tint?: string; alt?: string }) => <span className="thumb" style={{ background: tint }}>{src && <img src={photo(src)} alt={alt} loading="lazy" />}</span>;
export const Tile = ({ name, value, note, alert }: { name: string; value: React.ReactNode; note?: React.ReactNode; alert?: boolean }) => (
  <div className={`tile${alert ? ' alert' : ''}`}><span>{name}</span><strong>{value}</strong>{note && <small>{note}</small>}</div>
);
export const Total = ({ rows }: { rows: [string, React.ReactNode, boolean?][] }) => <dl className="totals">{rows.map(([k, v, strong], i) => <div key={i} className={strong ? 'strong' : ''}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
