import { Orders } from '@/features/dashboard/screens/Orders';
import { Needs } from '@/features/dashboard/ui/Shell';

export default function Page() {
  return <Needs permission="order.manage"><Orders /></Needs>;
}
