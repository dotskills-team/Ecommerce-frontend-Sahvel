import { Settings } from '@/features/dashboard/screens/Settings';
import { Needs } from '@/features/dashboard/ui/Shell';

export default function Page() {
  return <Needs permission="settings.manage"><Settings /></Needs>;
}
