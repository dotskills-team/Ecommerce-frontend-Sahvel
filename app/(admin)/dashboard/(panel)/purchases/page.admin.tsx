import { Purchases } from '@/features/dashboard/screens/Purchases';
import { Needs } from '@/features/dashboard/ui/Shell';

export default function Page() {
  return <Needs permission="purchase.manage"><Purchases /></Needs>;
}
