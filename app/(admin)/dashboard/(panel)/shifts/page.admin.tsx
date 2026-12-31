import { Shifts } from '@/features/dashboard/screens/Shifts';
import { Needs } from '@/features/dashboard/ui/Shell';

export default function Page() {
  return <Needs permission="report.view"><Shifts /></Needs>;
}
