import { Activity } from '@/features/dashboard/screens/Activity';
import { Needs } from '@/features/dashboard/ui/Shell';

export default function Page() {
  return <Needs permission="audit.view"><Activity /></Needs>;
}
