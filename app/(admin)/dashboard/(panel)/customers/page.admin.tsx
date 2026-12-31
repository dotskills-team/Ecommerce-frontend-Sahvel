import { Customers } from '@/features/dashboard/screens/Customers';
import { Needs } from '@/features/dashboard/ui/Shell';

export default function Page() {
  return <Needs permission="customer.view"><Customers /></Needs>;
}
