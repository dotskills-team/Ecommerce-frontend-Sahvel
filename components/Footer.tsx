import Link from 'next/link';
import type { ShopCategory } from '@/lib/categories';
import { count } from '@/lib/money';
import type { ShopInfo } from '@/lib/shop';
import { site } from '@/lib/site';
import { whatsappLink } from '@/lib/whatsapp';
import { T } from './Lang';

export function Footer({ shop, categories }: { shop: ShopInfo; categories: ShopCategory[] }) {
  const { contact, policies } = shop, own = contact.address;
  const hasRules = Object.values(policies).some((p) => p.bn || p.en) || Boolean(shop.points);
  const { en, bn } = site.address, year = new Date().getFullYear();
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(own.bn || bn.lines.join(', '))}`;
  return (
    <footer id="shop">
      <div className="foot-main">
        <div className="foot-visit">
          <h2><T en="Come and try it on" bn="এসে পরে দেখুন" /></h2>
          <address>
            {own.bn || own.en ? <span><T en={own.en || own.bn} bn={own.bn || own.en} /></span> : <>
              <span><T en={en.shop} bn={bn.shop} /></span>
              {en.lines.map((l, i) => <span key={l}><T en={l} bn={bn.lines[i]} /></span>)}
              <span>(<T en={en.note} bn={bn.note} />)</span>
            </>}
            {contact.phone && <a href={`tel:${contact.phone}`}>{contact.phone}</a>}
            {contact.hours.bn && <span><T {...contact.hours} /></span>}
          </address>
          {(contact.whatsapp || /^https:\/\//.test(contact.facebook)) && <p className="foot-social">
            {contact.whatsapp && <a href={whatsappLink(contact.whatsapp)} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
            {/^https:\/\//.test(contact.facebook) && <a href={contact.facebook} target="_blank" rel="noopener noreferrer">Facebook</a>}
          </p>}
          <a className="foot-map wide" href={map} target="_blank" rel="noopener noreferrer"><T en="Find us on the map" bn="ম্যাপে দেখুন" /></a>
        </div>
        <nav className="foot-links" aria-label="Footer">
          <h3 className="wide"><T en="Shop" bn="দোকান" /></h3>
          <Link href="/track"><T en="Where is my order?" bn="আমার অর্ডার কোথায়?" /></Link>
          {hasRules && <Link href="/rules"><T en="Delivery and returns" bn="ডেলিভারি ও ফেরতের নিয়ম" /></Link>}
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
