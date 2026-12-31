import { Products } from '@/features/dashboard/screens/Products';
import { Needs } from '@/features/dashboard/ui/Shell';

export default function Page() {
  return <Needs permission="catalog.manage"><Products /></Needs>;
}
