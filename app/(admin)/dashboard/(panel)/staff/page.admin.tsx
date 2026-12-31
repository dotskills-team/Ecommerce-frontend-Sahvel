import { Staff } from '@/features/dashboard/screens/Staff';
import { Needs } from '@/features/dashboard/ui/Shell';

export default function Page() {
  return <Needs permission="staff.manage"><Staff /></Needs>;
}
