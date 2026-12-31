import type { Metadata } from 'next';
import '@/features/dashboard/dashboard.css';

export const metadata: Metadata = { title: 'Sahvel dashboard', robots: { index: false, follow: false } };

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
