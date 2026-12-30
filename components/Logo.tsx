import { site } from '@/lib/site';
import { T } from './Lang';

/** The shop's mark: a clothes hanger whose hook is an S. The same drawing is in app/icon.svg. */
export function Logo() {
  return (
    <span className="logo">
      <svg viewBox="0 0 40 40" aria-hidden>
        <path fill="#b80f22" d="M0 0h40v40H0z" />
        <path d="M24.6 10.2A4.6 4.6 0 1 0 20 14.2a4.4 4.4 0 0 1 0 8.8L6.5 32h27L20 23" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="logo-name">{site.name}<small><T {...site.place} /></small></span>
    </span>
  );
}
