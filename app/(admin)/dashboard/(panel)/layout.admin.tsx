import { redirect } from 'next/navigation';
import { T } from '@/components/Lang';
import { Shell } from '@/features/dashboard/ui/Shell';
import { getMe } from '@/lib/backend';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { me, down } = await getMe();
  if (me) return <Shell me={me}>{children}</Shell>;
  if (!down) redirect('/dashboard/login');
  return (
    <main className="dash login">
      <div className="login-box" style={{ gridRow: '1 / -1' }}>
        <h1><T en="The shop server is off" bn="দোকানের সার্ভার বন্ধ" /></h1>
        <p><T en="Start it, then open this page again." bn="সার্ভার চালু করে পেজটা আবার খুলুন।" /></p>
        <a className="btn main" href="/dashboard"><T en="Try again" bn="আবার চেষ্টা করুন" /></a>
      </div>
    </main>
  );
}
