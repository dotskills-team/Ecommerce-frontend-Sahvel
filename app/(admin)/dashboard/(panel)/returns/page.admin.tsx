import { Returns } from '@/features/dashboard/screens/Returns';
import { Needs } from '@/features/dashboard/ui/Shell';

export default function Page() {
  return <Needs permission="order.manage"><Returns /></Needs>;
}
