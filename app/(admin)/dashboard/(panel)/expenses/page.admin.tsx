import { Expenses } from '@/features/dashboard/screens/Expenses';
import { Needs } from '@/features/dashboard/ui/Shell';

export default function Page() {
  return <Needs permission="expense.manage"><Expenses /></Needs>;
}
