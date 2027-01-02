import type { Metadata } from 'next';
import { Checkout } from '@/components/Checkout';
import { T } from '@/components/Lang';
import { getShop } from '@/lib/shop';
import { site } from '@/lib/site';

export const metadata: Metadata = { title: `Order | ${site.name}`, robots: { index: false } };

export default async function Page() {
  const { delivery, contact, points, askEmail } = await getShop();
  return <main className="page order-page"><h1><T en="Order" bn="অর্ডার করুন" /></h1><Checkout delivery={delivery} phone={contact.phone} points={points} askEmail={askEmail} /></main>;
}
