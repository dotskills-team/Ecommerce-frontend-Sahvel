import { Pos } from '@/features/dashboard/screens/Pos';
import { Needs } from '@/features/dashboard/ui/Shell';

export default function Page() {
  return <Needs permission="pos.sell"><Pos /></Needs>;
}
