import { Backup } from '@/features/dashboard/screens/Backup';
import { Needs } from '@/features/dashboard/ui/Shell';

export default function Page() {
  return <Needs permission="settings.manage"><Backup /></Needs>;
}
