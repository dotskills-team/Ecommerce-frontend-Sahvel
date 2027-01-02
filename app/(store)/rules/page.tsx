import type { Metadata } from 'next';
import { T } from '@/components/Lang';
import { PointRulesText } from '@/components/PointsInfo';
import { getShop } from '@/lib/shop';
import { site } from '@/lib/site';

export const metadata: Metadata = { title: `Delivery and returns | ${site.name}` };

/** What the owner wrote under Settings, Shop rules. Nothing is shown that the shop has not decided. */
export default async function Page() {
  const { policies, contact, points } = await getShop();
  const parts = [
    { key: 'delivery', title: <T en="Delivery" bn="ডেলিভারি" />, text: policies.delivery },
    { key: 'payment', title: <T en="Payment" bn="টাকা দেওয়া" />, text: policies.payment },
    { key: 'returns', title: <T en="Returns and exchanges" bn="ফেরত ও বদল" />, text: policies.returns },
  ].filter((p) => p.text.bn || p.text.en);
  return (
    <main className="page">
      <h1><T en="Delivery and returns" bn="ডেলিভারি ও ফেরত" /></h1>
      <div className="rules">
        {parts.map((p) => <section key={p.key}><h2>{p.title}</h2><p><T en={p.text.en || p.text.bn} bn={p.text.bn || p.text.en} /></p></section>)}
        {points && <section id="points"><h2><T en="Points for regular customers" bn="নিয়মিত ক্রেতার পয়েন্ট" /></h2><PointRulesText points={points} /></section>}
        {!parts.length && !points && <p><T en="The shop has not written its rules here yet. Please ask in the shop before you buy." bn="দোকানের নিয়ম এখনো এখানে লেখা হয়নি। কেনার আগে দোকানে জেনে নিন।" /></p>}
        {contact.phone && <p><T en="Questions? Call" bn="কিছু জানতে চাইলে ফোন করুন" /> <a href={`tel:${contact.phone}`}>{contact.phone}</a></p>}
      </div>
    </main>
  );
}
