import Link from 'next/link';
import { categories } from '@/lib/categories';
import { count } from '@/lib/money';
import type { ShopInfo } from '@/lib/shop';
import { site } from '@/lib/site';
import { T } from './Lang';

export function Footer({ contact }: { contact: ShopInfo['contact'] }) {
  const { en, bn } = site.address, year = new Date().getFullYear();
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(bn.lines.join(', '))}`;
  return (
    <footer id="shop">
      <div className="foot-main">
        <div className="foot-visit">
          <h2><T en="Come and try it on" bn="এসে পরে দেখুন" /></h2>
          <address>
            <span><T en={en.shop} bn={bn.shop} /></span>
            {en.lines.map((l, i) => <span key={l}><T en={l} bn={bn.lines[i]} /></span>)}
            <span>(<T en={en.note} bn={bn.note} />)</span>
            {contact.phone && <a href={`tel:${contact.phone}`}>{contact.phone}</a>}
            {contact.hours.bn && <span><T {...contact.hours} /></span>}
          </address>
          <a className="foot-map wide" href={map} target="_blank" rel="noopener noreferrer"><T en="Find us on the map" bn="ম্যাপে দেখুন" /></a>
        </div>
        <nav className="foot-links" aria-label="Footer">
          <h3 className="wide"><T en="Shop" bn="দোকান" /></h3>
          <Link href="/track"><T en="Where is my order?" bn="আমার অর্ডার কোথায়?" /></Link>
          <Link href="/shop"><T en="All clothes" bn="সব কাপড়" /></Link>
          {categories.map((c) => <Link key={c.id} href={`/shop/${c.id}`}><T en={c.name} bn={c.bn.name} /></Link>)}
        </nav>
      </div>
      <p className="foot-word" aria-hidden>{site.name}</p>
      <div className="foot-end">
        <p>© <T en={String(year)} bn={count(year, 'bn').replace(/,/g, '')} /> {site.name}, <T {...site.place} /></p>
        <p><T en="Photos, names and prices are samples for now." bn="ছবি, নাম ও দাম আপাতত নমুনা।" /></p>
        <p><T en="Developed by" bn="তৈরি করেছে" /> <strong>Dotskills</strong></p>
      </div>
    </footer>
  );
}
