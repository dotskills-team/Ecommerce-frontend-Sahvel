'use client';

import { useEffect, useState } from 'react';
import { api, useApi } from '../api';
import type { List, Order } from '../types';
import { Button, Check, Field, Form, Select, useAction, useWords } from './kit';

type Service = { id: string; name: string; api: boolean; ready: boolean; needsPlace: boolean };
const STALE_MS = 10 * 60_000;

/** Sends the parcel: straight to the courier when its keys are filled in, otherwise the number is typed in. */
export function SendParcel({ order: o, onDone }: { order: Order; onDone: () => Promise<void> }) {
  const { t } = useWords();
  const { data } = useApi<List<Service>>('/admin/couriers');
  const { busy, error, run } = useAction();
  const [picked, setPicked] = useState<string>();
  if (!data) return <p className="muted">{t('Loading…', 'আসছে…')}</p>;
  const id = picked ?? data.items.find((s) => s.ready)?.id ?? '';
  const service = data.items.find((s) => s.id === id);
  const direct = service?.ready;
  return (
    <Form
      save={direct ? t(`Send to ${service.name}`, `${service.name}-এ পাঠান`) : t('Sent out', 'পাঠিয়ে দিয়েছি')}
      busy={busy}
      error={error}
      onSave={(v) => run(async () => {
        try {
          if (direct) await api('POST', `/admin/couriers/${o.no}/book`, { service: id, weight: Number(v.text('weight')), note: v.text('note'), thana: v.text('thana'), district: v.text('district'), again: v.on('again') });
          else await api('POST', `/admin/orders/${o.no}/status`, { status: 'shipped', ...(service && { courier: { name: service.name, tracking: v.text('tracking') } }) });
        } finally {
          await onDone();
        }
      })}
    >
      <h2>{t('Send the parcel', 'পার্সেল পাঠান')}</h2>
      <Select label={t('Courier', 'কুরিয়ার')} value={id} onChange={(e) => setPicked(e.target.value)}>
        <option value="">{t('Own delivery', 'নিজেরা ডেলিভারি দেব')}</option>
        {data.items.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
      </Select>
      {service && !direct && <>
        <p className="muted">{service.api ? t('Not connected yet: book the parcel in the courier panel, then write its number here.', 'এখনো সংযোগ হয়নি: কুরিয়ারের প্যানেলে পার্সেল তুলে নম্বরটা এখানে লিখুন।') : t('Book the parcel at their counter, then write the number here.', 'কাউন্টারে পার্সেল বুক করে নম্বরটা এখানে লিখুন।')}</p>
        <Field label={t('Tracking number', 'ট্র্যাকিং নম্বর')} name="tracking" maxLength={80} />
      </>}
      {direct && <>
        {service.needsPlace && <div className="pair"><Field label={t('Thana', 'থানা')} name="thana" required maxLength={60} /><Field label={t('District', 'জেলা')} name="district" required maxLength={60} /></div>}
        <div className="pair"><Field label={t('Weight (kg)', 'ওজন (কেজি)')} name="weight" type="number" min={0.5} max={10} step={0.1} defaultValue={0.5} required /><Field label={t('Note for the courier', 'কুরিয়ারের জন্য নোট')} name="note" maxLength={200} /></div>
        {o.courier?.unclear && <Check name="again" required label={t("I looked in the courier's panel: this parcel is not there.", 'কুরিয়ারের প্যানেলে দেখেছি, এই পার্সেল সেখানে নেই।')} />}
      </>}
    </Form>
  );
}

/** Where the courier says the parcel is. Asked again when the order is opened and the last answer is old. */
export function ParcelStatus({ order: o, onDone }: { order: Order; onDone: () => Promise<void> }) {
  const { t, time } = useWords();
  const { busy, error, run } = useAction();
  const ask = () => run(async () => { await api('POST', `/admin/couriers/${o.no}/refresh`); await onDone(); }, null);
  const { service, parcelAt, parcel } = o.courier ?? {};
  useEffect(() => {
    if (service && o.status === 'shipped' && (!parcelAt || Date.now() - Date.parse(parcelAt) > STALE_MS)) void ask();
  }, [o.no]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!service) return null;
  return (
    <div className="row">
      <span>{t('Courier says', 'কুরিয়ার বলছে')}: <b>{parcel ? parcel.replaceAll('_', ' ') : '—'}</b> {parcelAt && <small className="muted">{time(parcelAt)}</small>}</span>
      <Button disabled={busy} onClick={ask}>{t('Ask again', 'আবার দেখুন')}</Button>
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}
