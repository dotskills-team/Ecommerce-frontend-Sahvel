'use client';

import { api, download, useApi } from '../api';
import { Button, Head, Table, useAction, useWords } from '../ui/kit';

type File = { file: string; size: number; at: string };
export function Backup() {
  const { t, num, time } = useWords();
  const { busy, run } = useAction();
  const { data, loading, reload } = useApi<{ automatic: boolean; items: File[] }>('/admin/backups');
  const size = (n: number) => (n < 1_048_576 ? `${num(Math.max(1, Math.round(n / 1024)))} KB` : `${num(Math.round(n / 104_857.6) / 10)} MB`);
  return (
    <>
      <Head title={t('Backup', 'ব্যাকআপ')}><Button kind="main" disabled={busy} onClick={() => run(async () => { await api('POST', '/admin/backups'); await reload(); }, t('Backup made', 'ব্যাকআপ হয়েছে'))}>{busy ? t('Working…', 'হচ্ছে…') : t('Make a backup now', 'এখন ব্যাকআপ নিন')}</Button></Head>
      <div className="panel-card stack" style={{ marginBottom: '1rem', gap: '.5rem' }}>
        {data && <p>{data.automatic ? t('A backup is also made by itself every day.', 'প্রতিদিন নিজে থেকেও একটা ব্যাকআপ হয়।') : <b className="red">{t('The daily backup is off.', 'প্রতিদিনের ব্যাকআপ বন্ধ আছে।')}</b>}</p>}
        <p className="muted">{t('A backup holds the whole business: products, orders, customers and money. The newest 14 are kept on the shop computer. Once a week, download one to a pen drive or Google Drive, and do not give it to anyone.', 'ব্যাকআপে পুরো ব্যবসার সব তথ্য থাকে: পণ্য, অর্ডার, কাস্টমার, টাকা। শেষ ১৪টা সার্ভার কম্পিউটারে থাকে। সপ্তাহে একবার ডাউনলোড করে পেনড্রাইভ বা Google Drive-এ রাখুন। ফাইলটা কাউকে দেবেন না।')}</p>
      </div>
      <Table rows={data?.items} loading={loading} id={(b) => b.file} empty={t('No backup yet.', 'এখনো কোনো ব্যাকআপ নেই।')} columns={[
        { name: t('Made', 'কখন'), main: true, cell: (b) => time(b.at) }, { name: t('Size', 'আকার'), right: true, cell: (b) => size(b.size) },
        { name: '', right: true, cell: (b) => <a className="btn" href={download(`/admin/backups/${b.file}`)}>{t('Download', 'ডাউনলোড')}</a> },
      ]} />
    </>
  );
}
