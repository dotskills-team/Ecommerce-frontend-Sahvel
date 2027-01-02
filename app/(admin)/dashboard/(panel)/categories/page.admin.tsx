import { Categories } from '@/features/dashboard/screens/Categories';
import { Needs } from '@/features/dashboard/ui/Shell';

export default function Page() {
  return <Needs permission="catalog.manage"><Categories /></Needs>;
}
