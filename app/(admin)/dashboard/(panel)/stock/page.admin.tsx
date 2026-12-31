import { Stock } from '@/features/dashboard/screens/Stock';
import { Needs } from '@/features/dashboard/ui/Shell';

export default function Page() {
  return <Needs permission="stock.manage"><Stock /></Needs>;
}
