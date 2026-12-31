import { useApi } from '../api';
import { useWords } from './kit';

/** Cash paid while your till is closed belongs to no till, so say so before it is saved. */
export function CashNote({ method }: { method: string }) {
  const { t } = useWords();
  const { data } = useApi<{ shift: object | null }>(method === 'cash' ? '/admin/pos/shift' : null);
  if (method !== 'cash' || !data || data.shift) return null;
  return <p className="error" role="status">{t('Your till is closed, so this cash will not be counted in any till. If you take it from the till, open the till in the POS first.', 'আপনার ক্যাশ খোলা নেই, তাই এই নগদ টাকা কোনো ক্যাশের হিসাবে ধরা হবে না। ক্যাশ থেকে টাকা নিলে আগে POS-এ গিয়ে শিফট খুলুন।')}</p>;
}
