import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="page">
      <h1>Page not found</h1>
      <div className="nothing">
        <p>This page or piece is not in the shop.</p>
        <Link className="solid wide link-button" href="/shop">See all clothes</Link>
      </div>
    </main>
  );
}
