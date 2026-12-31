import { Reports } from '@/features/dashboard/screens/Reports';
import { Needs } from '@/features/dashboard/ui/Shell';

export default function Page() {
  return <Needs permission="report.view"><Reports /></Needs>;
}
