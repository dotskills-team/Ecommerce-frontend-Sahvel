'use client';

import { api, useApi } from '../api';
import type { Settings } from '../types';
import { mailError, mailKind } from '../words';
import { Badge, Button, Check, Form, Select, Table, useAction, useWords } from './kit';

type Mail = { _id: string; kind: string; ref: string; to: string; status: 'waiting' | 'sent' | 'failed'; error?: string; at: string; sentAt?: string };
const toCustomer = ['received', 'shipped', 'delivered', 'cancelled', 'returned'] as const, toShop = ['new-order', 'refused', 'daily'] as const;

/** Which mails are sent, and what became of the newest ones. */
export function MailSettings({ data: { mail }, save, busy, error }: { data: Settings; save: (part: object) => Promise<boolean>; busy: boolean; error: string }) {
  const { t, w, num, time } = useWords();
  const again = useAction();
  const { data, loading, reload } = useApi<{ ready: boolean; items: Mail[] }>('/admin/mails');
  return (
    <div className="stack">
      {data && !data.ready && <p className="error">{t('No mail is sent yet: GMAIL_USER and GMAIL_APP_PASSWORD are empty in the .env file of the server.', 'এখনো কোনো ইমেইল যাবে না। সার্ভারের .env ফাইলে GMAIL_USER আর GMAIL_APP_PASSWORD খালি আছে।')}</p>}
      <Form save={t('Save', 'সেভ করুন')} busy={busy} error={error} onSave={(v) => save({ mail: { ...Object.fromEntries([...toCustomer, ...toShop].map((k) => [k, v.on(k)])), dailyHour: v.num('hour') } })}>
        <h2>{t('To the customer', 'ক্রেতার কাছে')}</h2>
        <p className="muted">{t('Only for online orders, and only when the customer gave an e-mail address.', 'শুধু অনলাইন অর্ডারে, আর ক্রেতা ইমেইল দিলে তবেই যায়।')}</p>
        {toCustomer.map((k) => <Check key={k} name={k} label={w(mailKind[k])} defaultChecked={mail[k]} />)}
        <h2>{t('To the shop', 'দোকানের কাছে')}</h2>
        {toShop.map((k) => <Check key={k} name={k} label={w(mailKind[k])} defaultChecked={mail[k]} />)}
        <Select label={t('Hour of the daily mail', 'প্রতিদিনের হিসাব কখন যাবে')} name="hour" defaultValue={mail.dailyHour}>
          {Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{t(`${h}:00`, `${h < 4 ? 'রাত' : h < 6 ? 'ভোর' : h < 12 ? 'সকাল' : h < 15 ? 'দুপুর' : h < 18 ? 'বিকাল' : h < 20 ? 'সন্ধ্যা' : 'রাত'} ${num(h % 12 || 12)}টা`)}</option>)}
        </Select>
      </Form>
      <h2>{t('The newest mails', 'শেষ ইমেইলগুলো')}</h2>
      {again.error && <p className="error" role="alert">{again.error}</p>}
      <Table rows={data?.items} loading={loading} id={(m) => m._id} empty={t('No mail yet.', 'এখনো কোনো ইমেইল যায়নি।')} columns={[
        { name: t('Mail', 'ইমেইল'), main: true, cell: (m) => <span>{w(mailKind[m.kind])}<small>{m.ref}</small></span> },
        { name: t('To', 'কার কাছে'), cell: (m) => <span style={{ overflowWrap: 'anywhere' }}>{m.to}</span> },
        { name: t('When', 'কখন'), cell: (m) => time(m.sentAt ?? m.at) },
        { name: '', right: true, cell: (m) => m.status === 'sent' ? <Badge tone="line">{t('Sent', 'গেছে')}</Badge> : <span>{m.status === 'waiting' ? <Badge>{t('Waiting', 'অপেক্ষায়')}</Badge> : <Button disabled={again.busy} onClick={() => again.run(async () => { await api('POST', `/admin/mails/${m._id}/again`); await reload(); })}>{t('Send again', 'আবার পাঠান')}</Button>}{m.error && <small className="red">{w(mailError[m.error])}</small>}</span> },
      ]} />
    </div>
  );
}
