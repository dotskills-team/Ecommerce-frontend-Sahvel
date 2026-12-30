import Link from 'next/link';
import { categories } from '@/lib/categories';
import { site } from '@/lib/site';

export function Footer() {
  const { address } = site;
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address.lines.join(', '))}`;
  return (
    <footer id="shop">
      <div className="foot-main">
        <div className="foot-visit">
          <h2>Come and try it on</h2>
          <address lang="bn">
            <span lang="en">{address.shop}</span>
            {address.lines.map((l) => <span key={l}>{l}</span>)}
            <span>({address.note})</span>
          </address>
          <a className="foot-map wide" href={map} target="_blank" rel="noopener noreferrer">Find us on the map</a>
        </div>
        <nav className="foot-links" aria-label="Footer">
          <h3 className="wide">Shop</h3>
          <Link href="/shop">All clothes</Link>
          {categories.map((c) => <Link key={c.id} href={`/shop/${c.id}`}>{c.name}</Link>)}
        </nav>
      </div>
      <p className="foot-word" aria-hidden>{site.name}</p>
      <div className="foot-end">
        <p>© {new Date().getFullYear()} {site.name}, {site.place}</p>
        <p>Photos, names and prices are samples for now.</p>
        <p>Developed by <strong>Dotskills</strong></p>
      </div>
    </footer>
  );
}
