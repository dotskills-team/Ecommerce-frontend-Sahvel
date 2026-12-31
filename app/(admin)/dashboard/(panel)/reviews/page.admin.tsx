import { Reviews } from '@/features/dashboard/screens/Reviews';
import { Needs } from '@/features/dashboard/ui/Shell';

export default function Page() {
  return <Needs permission="review.manage"><Reviews /></Needs>;
}
