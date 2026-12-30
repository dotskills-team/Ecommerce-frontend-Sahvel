import Link from 'next/link';
import { T } from '@/components/Lang';

export default function NotFound() {
  return (
    <main className="page">
      <h1><T en="Page not found" bn="পেজটি পাওয়া যায়নি" /></h1>
      <div className="nothing">
        <p><T en="This page or piece is not in the shop." bn="এই পেজ বা কাপড়টি দোকানে নেই।" /></p>
        <Link className="solid wide link-button" href="/shop"><T en="See all clothes" bn="সব কাপড় দেখুন" /></Link>
      </div>
    </main>
  );
}
