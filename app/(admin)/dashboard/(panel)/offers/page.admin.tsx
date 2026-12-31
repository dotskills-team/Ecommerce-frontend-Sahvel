import { Offers } from '@/features/dashboard/screens/Offers';
import { Needs } from '@/features/dashboard/ui/Shell';

export default function Page() {
  return <Needs permission="offer.manage"><Offers /></Needs>;
}
