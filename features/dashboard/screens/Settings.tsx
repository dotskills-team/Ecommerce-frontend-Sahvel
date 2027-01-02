'use client';

import { useState } from 'react';
import { api, useApi } from '../api';
import type { Page, Settings as Data, StockProduct, Words } from '../types';
import { MailSettings } from '../ui/MailSettings';
import { PhotoField } from '../ui/PhotoField';
import { Button, Check, Field, Form, Head, Tabs, Thumb, useAction, useWords, type Values } from '../ui/kit';

type Tab = 'contact' | 'delivery' | 'home' | 'policies' | 'pos' | 'points' | 'mail' | 'chat';
export function Settings() {
  const { t } = useWords();
  const [tab, setTab] = useState<Tab>('contact');
  const { data, loading, reload } = useApi<Data>('/admin/settings');
  const { busy, error, run } = useAction();
  const save = (part: object) => run(async () => { await api('PATCH', '/admin/settings', part); await reload(); });
  const props = data && { data, save, busy, error };
  return (
    <>
      <Head title={t('Settings', 'সেটিংস')} />
      <Tabs<Tab> value={tab} onChange={setTab} items={[['contact', t('Phone and address', 'ফোন ও ঠিকানা')], ['delivery', t('Delivery', 'ডেলিভারি')], ['home', t('Homepage', 'হোমপেজ')], ['policies', t('Shop rules', 'দোকানের নিয়ম')], ['pos', t('POS and receipt', 'POS ও রসিদ')], ['points', t('Points', 'পয়েন্ট')], ['mail', t('E-mail', 'ইমেইল')], ['chat', t('Chatbot', 'চ্যাটবট')]]} />
      {!props ? <p className="empty-note">{loading ? t('Loading…', 'আসছে…') : t('Could not load this.', 'দেখানো যায়নি।')}</p> : <div className="panel-card" style={{ maxWidth: '56rem' }} key={tab}>
        {tab === 'contact' && <Contact {...props} />}{tab === 'delivery' && <Delivery {...props} />}{tab === 'home' && <Home {...props} />}{tab === 'policies' && <Policies {...props} />}{tab === 'pos' && <PosSettings {...props} />}{tab === 'points' && <PointSettings {...props} />}{tab === 'mail' && <MailSettings {...props} />}{tab === 'chat' && <ChatAnswers {...props} />}
      </div>}
    </>
  );
}
type Props = { data: Data; save: (part: object) => Promise<boolean>; busy: boolean; error: string };
const both = (v: Values, name: string): Words => ({ en: v.text(`${name}-en`), bn: v.text(`${name}-bn`) });
function Both({ name, label, value, long }: { name: string; label: [string, string]; value: Words; long?: boolean }) {
  const { t } = useWords();
  return <div className="pair"><Field as={long ? 'textarea' : undefined} label={`${t(...label)}, ${t('Bangla', 'বাংলা')}`} name={`${name}-bn`} defaultValue={value.bn} /><Field as={long ? 'textarea' : undefined} label={`${t(...label)}, ${t('English', 'ইংরেজি')}`} name={`${name}-en`} defaultValue={value.en} /></div>;
}

function Contact({ data: { contact: c }, save, busy, error }: Props) {
  const { t } = useWords();
  return <Form save={t('Save', 'সেভ করুন')} busy={busy} error={error} onSave={(v) => save({ contact: { phone: v.text('phone'), whatsapp: v.text('whatsapp'), facebook: v.text('facebook'), address: both(v, 'address'), hours: both(v, 'hours') } })}>
    <div className="pair"><Field label={t('Shop phone', 'দোকানের ফোন')} name="phone" type="tel" defaultValue={c.phone} /><Field label="WhatsApp" name="whatsapp" type="tel" defaultValue={c.whatsapp} /></div><Field label={t('Facebook page address', 'ফেসবুক পেজের লিংক')} name="facebook" type="url" defaultValue={c.facebook} placeholder="https://facebook.com/..." />
    <Both name="address" label={['Address', 'ঠিকানা']} value={c.address} /><Both name="hours" label={['Opening hours', 'খোলা থাকার সময়']} value={c.hours} />
    <p className="muted">{t('The address and phone are printed on receipts.', 'ঠিকানা ও ফোন রসিদে ছাপা হয়।')}</p></Form>;
}

function Delivery({ data: { delivery }, save, busy, error }: Props) {
  const { t } = useWords();
  const [areas, setAreas] = useState(delivery.areas.map((a) => ({ id: a.id, en: a.name.en, bn: a.name.bn, charge: String(a.charge) })));
  const patch = (i: number, part: object) => setAreas(areas.map((a, k) => (k === i ? { ...a, ...part } : a)));
  return <Form save={t('Save', 'সেভ করুন')} busy={busy} error={error} onSave={(v) => save({ delivery: { areas: areas.map((a) => ({ id: a.id, name: { en: a.en, bn: a.bn }, charge: Number(a.charge) })), freeOver: v.num('free') } })}>
    <p>{t('Online ordering opens when there is at least one area.', 'অন্তত একটা এলাকা দিলে অনলাইন অর্ডার চালু হবে।')}</p>
    {areas.map((a, i) => <div className="pair" key={a.id}><Field label={t('Area in Bangla', 'এলাকা, বাংলা')} value={a.bn} required onChange={(e) => patch(i, { bn: e.target.value })} placeholder="ফেনী জেলার ভেতরে" /><Field label={t('Area in English', 'এলাকা, ইংরেজি')} value={a.en} required onChange={(e) => patch(i, { en: e.target.value })} placeholder="Inside Feni" /><Field label={t('Charge (taka)', 'চার্জ (টাকা)')} type="number" min={0} value={a.charge} required onChange={(e) => patch(i, { charge: e.target.value })} /><Button style={{ alignSelf: 'end' }} onClick={() => setAreas(areas.filter((_, k) => k !== i))}>{t('Remove', 'বাদ দিন')}</Button></div>)}
    <Button onClick={() => setAreas([...areas, { id: `area-${Date.now().toString(36)}`, en: '', bn: '', charge: '' }])}>{t('Add an area', 'এলাকা যোগ করুন')}</Button>
    <Field label={t('Free delivery from (taka)', 'কত টাকার বেশি কিনলে ডেলিভারি ফ্রি')} name="free" type="number" min={0} defaultValue={delivery.freeOver} hint={t('0 = never free', '০ = ফ্রি নেই')} /></Form>;
}

function Home({ data: { home }, save, busy, error }: Props) {
  const { lang, t, num } = useWords();
  const { data } = useApi<Page<StockProduct>>('/admin/catalog/products?active=true&limit=100');
  const [hero, setHero] = useState(home.heroIds);
  const [fresh, setFresh] = useState(home.newIds);
  const [banners, setBanners] = useState(home.banners.map((b, i) => ({ ...b, key: i })));
  const patch = (i: number, part: object) => setBanners(banners.map((b, k) => (k === i ? { ...b, ...part } : b)));
  const pick = (list: string[], set: (l: string[]) => void, items: StockProduct[], max: number) => <div className="choices" style={{ maxHeight: '22rem' }}>{items.map((p) => { const at = list.indexOf(p._id); return <button type="button" className="choice" key={p._id} aria-pressed={at >= 0} disabled={at < 0 && list.length >= max} onClick={() => set(at < 0 ? [...list, p._id] : list.filter((x) => x !== p._id))}><span className="with-photo"><Thumb src={p.photos[0]} tint={p.tint} /><span>{lang === 'bn' ? p.bn.name : p.name}{(p.online === false || !p.photos.length) && <small className="red">{t('Not on the website', 'ওয়েবসাইটে নেই')}</small>}</span></span>{at >= 0 && <span className="badge is-red">{num(at + 1)}</span>}</button>; })}</div>;
  return <Form save={t('Save', 'সেভ করুন')} busy={busy || !data || banners.some((b) => !b.image)} error={error} onSave={() => save({ home: { ...home, heroIds: hero, newIds: fresh, banners: banners.map(({ image, title, link, active }) => ({ image, title, link, active })) } })}>
    <h2>{t('Hanging in the hero', 'হিরোর হ্যাঙ্গারে কোন কাপড়')}</h2><p className="muted">{t('Tap to choose; the number is the order. Only pieces with a hanger photo can hang here.', 'বাছতে চাপ দিন, নম্বরটা সাজানোর ক্রম। যেগুলোর হ্যাঙ্গারসহ ছবি আছে শুধু সেগুলোই এখানে ঝোলানো যায়।')}</p>{data && pick(hero, setHero, data.items.filter((p) => p.rail), 12)}
    <h2>{t('New in', 'নতুন এসেছে')}</h2><p className="muted">{t('The first one is shown large. Five look best.', 'প্রথমটা বড় করে দেখানো হয়। পাঁচটা সবচেয়ে সুন্দর লাগে।')}</p>{data && pick(fresh, setFresh, data.items, 12)}
    <h2>{t('Banners', 'ব্যানার')}</h2><p className="muted">{t('A wide picture for a sale or a festival, shown near the top of the homepage. About 1600 × 600 looks best.', 'সেল বা উৎসবের চওড়া ছবি, হোমপেজের উপরের দিকে দেখা যায়। ১৬০০ × ৬০০ মাপের ছবি সবচেয়ে ভালো।')}</p>
    {banners.map((b, i) => <div className="stack" key={b.key} style={{ borderBottom: '1px solid var(--line)', paddingBottom: '1rem', gap: '.75rem' }}><PhotoField label={t('Picture', 'ছবি')} value={b.image} onChange={(image) => patch(i, { image })} /><div className="pair"><Field label={t('Words in Bangla', 'লেখা, বাংলা')} value={b.title.bn} required maxLength={120} placeholder="ঈদ কালেকশন" onChange={(e) => patch(i, { title: { ...b.title, bn: e.target.value } })} /><Field label={t('Words in English', 'লেখা, ইংরেজি')} value={b.title.en} required maxLength={120} placeholder="Eid collection" onChange={(e) => patch(i, { title: { ...b.title, en: e.target.value } })} /></div><Field label={t('Opens (optional)', 'চাপ দিলে কোথায় যাবে (না দিলেও চলবে)')} value={b.link} pattern="(/(?!/)|https://).*" placeholder="/shop/shirts" hint={t('A page of this website, or an address with https://', 'এই ওয়েবসাইটের পেজ, অথবা https:// দিয়ে শুরু লিংক')} onChange={(e) => patch(i, { link: e.target.value })} /><div className="row"><Check label={t('Show', 'দেখান')} checked={b.active} onChange={(e) => patch(i, { active: e.target.checked })} /><Button onClick={() => setBanners(banners.filter((_, k) => k !== i))}>{t('Remove', 'বাদ দিন')}</Button></div></div>)}
    {banners.length < 5 && <div><Button onClick={() => setBanners([...banners, { key: Date.now(), image: '', title: { en: '', bn: '' }, link: '', active: true }])}>{t('Add a banner', 'ব্যানার যোগ করুন')}</Button></div>}</Form>;
}

function Policies({ data: { policies: p }, save, busy, error }: Props) {
  const { t } = useWords();
  return <Form save={t('Save', 'সেভ করুন')} busy={busy} error={error} onSave={(v) => save({ policies: { delivery: both(v, 'delivery'), payment: both(v, 'payment'), returns: both(v, 'returns') } })}><Both long name="delivery" label={['Delivery', 'ডেলিভারি']} value={p.delivery} /><Both long name="payment" label={['Payment', 'পেমেন্ট']} value={p.payment} /><Both long name="returns" label={['Returns', 'ফেরত ও বদল']} value={p.returns} /></Form>;
}

function PosSettings({ data: { pos }, save, busy, error }: Props) {
  const { t } = useWords();
  return <Form save={t('Save', 'সেভ করুন')} busy={busy} error={error} onSave={(v) => save({ pos: { cashierDiscount: v.num('discount'), receiptNote: both(v, 'note') } })}>
    <Field label={t('Largest discount a cashier may give (%)', 'ক্যাশিয়ার সর্বোচ্চ কত ছাড় দিতে পারবে (%)')} name="discount" type="number" min={0} max={100} defaultValue={pos.cashierDiscount} /><Both name="note" label={['Line at the end of the receipt', 'রসিদের শেষের লেখা']} value={pos.receiptNote} /></Form>;
}

function PointSettings({ data: { points: p }, save, busy, error }: Props) {
  const { t, cash, num } = useWords();
  // before the first start the usual numbers are filled in
  const [v, setV] = useState({ ...p, earnPer: p.on ? p.earnPer : p.earnPer || 100 });
  const number = (name: 'earnPer' | 'value' | 'target' | 'bonus') => ({ type: 'number', required: true, value: v[name], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [name]: Math.max(0, Math.round(Number(e.target.value) || 0)) }) });
  const tick = (name: 'on' | 'tell' | 'bonusOn') => ({ checked: v[name], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [name]: e.target.checked }) });
  const goal = v.bonusOn && v.target > 0 ? v.bonus : 0, bought = v.target || 5000, points = (v.earnPer > 0 ? Math.floor(bought / v.earnPer) : 0) + goal;
  return <Form save={t('Save', 'সেভ করুন')} busy={busy} error={error} onSave={() => save({ points: v })}>
    <Check label={t('Points are on', 'পয়েন্ট চালু')} {...tick('on')} />
    <p className="muted">{t('While off, nobody earns or uses points. Points already collected stay.', 'বন্ধ রাখলে কেউ নতুন পয়েন্ট পাবে না, খরচও করতে পারবে না। আগের জমা পয়েন্ট থেকে যাবে।')}</p>
    {v.on && <>
      <div className="pair"><Field label={t('One point for every (taka)', 'কত টাকায় ১ পয়েন্ট')} min={0} {...number('earnPer')} hint={t('0 = only the monthly bonus', '০ দিলে শুধু মাসের বোনাস')} /><Field label={t('One point is worth (taka)', '১ পয়েন্টের দাম (টাকা)')} min={1} {...number('value')} /></div>
      <Check label={t('Monthly bonus is on', 'মাসের বোনাস চালু')} {...tick('bonusOn')} />
      {v.bonusOn && <div className="pair"><Field label={t('Target in one month (taka)', 'এক মাসে কত টাকার টার্গেট')} min={1} {...number('target')} /><Field label={t('Bonus points', 'বোনাস পয়েন্ট')} min={1} {...number('bonus')} /></div>}
      <Check label={t('Tell customers: on the website, the receipt and the order page', 'ক্রেতাকে জানানো হবে: ওয়েবসাইটে, রসিদে ও অর্ডারের পাতায়')} {...tick('tell')} />
      <p><b>{t('Example', 'উদাহরণ')}:</b> {t(`somebody who buys for ${cash(bought)} in one month gets ${points} points, worth ${cash(points * v.value)}. That is ${num(Math.round((points * v.value * 1000) / bought) / 10)}% of the sale.`, `এক মাসে ${cash(bought)} কিনলে মোট ${num(points)} পয়েন্ট, দাম ${cash(points * v.value)}। এটা বিক্রির ${num(Math.round((points * v.value * 1000) / bought) / 10)}%।`)}</p>
    </>}</Form>;
}

function ChatAnswers({ data: { chat }, save, busy, error }: Props) {
  const { t } = useWords();
  const [list, setList] = useState(chat.map((c, i) => ({ id: i, words: c.words.join(', '), ...c.answer })));
  const patch = (i: number, part: object) => setList(list.map((c, k) => (k === i ? { ...c, ...part } : c)));
  return <Form save={t('Save', 'সেভ করুন')} busy={busy} error={error} onSave={() => save({ chat: list.map((c) => ({ words: c.words.split(',').map((x) => x.trim()).filter(Boolean), answer: { en: c.en, bn: c.bn } })) })}>
    <p>{t('When a customer writes one of these words, the chatbot gives your answer.', 'কাস্টমার এই শব্দগুলোর কোনোটা লিখলে চ্যাটবট আপনার উত্তর দেবে।')}</p>
    {list.map((c, i) => <div className="stack" key={c.id} style={{ borderBottom: '1px solid var(--line)', paddingBottom: '1rem', gap: '.75rem' }}><Field label={t('Words, with commas', 'শব্দ, কমা দিয়ে')} value={c.words} required onChange={(e) => patch(i, { words: e.target.value })} placeholder={t('parking, car', 'পার্কিং, গাড়ি')} /><div className="pair"><Field as="textarea" label={t('Answer in Bangla', 'উত্তর, বাংলা')} value={c.bn} required onChange={(e) => patch(i, { bn: e.target.value })} /><Field as="textarea" label={t('Answer in English', 'উত্তর, ইংরেজি')} value={c.en} required onChange={(e) => patch(i, { en: e.target.value })} /></div><Button onClick={() => setList(list.filter((_, k) => k !== i))}>{t('Remove', 'বাদ দিন')}</Button></div>)}
    <Button onClick={() => setList([...list, { id: Date.now(), words: '', en: '', bn: '' }])}>{t('Add an answer', 'উত্তর যোগ করুন')}</Button></Form>;
}
