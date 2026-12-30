import { categories } from '@/lib/categories';
import { site } from '@/lib/site';

export function Footer() {
  const { address } = site;
  return (
    <footer id="shop">
      <p className="giant" aria-hidden>{site.name}</p>
      <div className="foot-grid">
        <address lang="bn">
          <strong>{site.name}</strong>
          <span lang="en">{address.shop}</span>
          {address.lines.map((l) => <span key={l}>{l}</span>)}
          <span>({address.note})</span>
        </address>
        <nav className="wide" aria-label="Footer">
          <a href="#rail">The Rail</a>
          <a href="#looks">Looks</a>
          {categories.map((c) => <a key={c.id} href={`#${c.id}`}>{c.name}</a>)}
        </nav>
        <p className="note">Photos, product names and prices are samples until our own stock goes online.</p>
      </div>
    </footer>
  );
}
