import type { Metadata } from 'next';
import { T } from '@/components/Lang';
import { TrackOrder } from '@/components/TrackOrder';
import { site } from '@/lib/site';

export const metadata: Metadata = { title: `Where is my order? | ${site.name}` };

export default function Page() {
  return <main className="page order-page"><h1><T en="Where is my order?" bn="আমার অর্ডার কোথায়?" /></h1><TrackOrder /></main>;
}
