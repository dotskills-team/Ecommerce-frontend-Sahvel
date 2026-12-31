import { StoreShell } from '@/components/StoreShell';

/** Pages are kept and built again at most every 30 seconds. */
export const revalidate = 30;

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return <StoreShell>{children}</StoreShell>;
}
