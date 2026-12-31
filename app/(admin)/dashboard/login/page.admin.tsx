import { redirect } from 'next/navigation';
import { Login } from '@/features/dashboard/screens/Login';
import { getMe } from '@/lib/backend';

export default async function Page() {
  if ((await getMe()).me) redirect('/dashboard');
  return <Login />;
}
