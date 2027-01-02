import type { Words } from './types';

type Item = { href: string; name: Words; needs?: string; icon: string };
/** The menu, in groups. `needs` is the permission from the backend; icons are 24x24 line drawings. */
export const menu: { name: Words; items: Item[] }[] = [
  { name: { en: 'Selling', bn: 'বিক্রি' }, items: [
    { href: '/dashboard', name: { en: 'Overview', bn: 'এক নজরে' }, needs: 'report.view', icon: 'M4 13h7V4H4zM13 20h7V11h-7zM4 20h7v-4H4zM13 8h7V4h-7z' },
    { href: '/dashboard/pos', name: { en: 'POS', bn: 'POS বিক্রি' }, needs: 'pos.sell', icon: 'M4 4h16v10H4zM2 20h20M7 14v6M17 14v6M8 8h4' },
    { href: '/dashboard/orders', name: { en: 'Orders', bn: 'অর্ডার' }, needs: 'order.manage', icon: 'M5 8h14l1 13H4zM9 11V6a3 3 0 0 1 6 0v5' },
    { href: '/dashboard/returns', name: { en: 'Returns', bn: 'ফেরত' }, needs: 'order.manage', icon: 'M9 5 4 10l5 5M4 10h10a5 5 0 0 1 0 10h-3' },
    { href: '/dashboard/customers', name: { en: 'Customers', bn: 'কাস্টমার ও বাকি' }, needs: 'customer.view', icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21a8 8 0 0 1 16 0' },
  ] },
  { name: { en: 'Clothes', bn: 'কাপড়' }, items: [
    { href: '/dashboard/products', name: { en: 'Products', bn: 'পণ্য' }, needs: 'catalog.manage', icon: 'M8 4 3 8l3 3 1-1v10h10V10l1 1 3-3-5-4a4 4 0 0 1-8 0' },
    { href: '/dashboard/categories', name: { en: 'Categories', bn: 'ক্যাটাগরি' }, needs: 'catalog.manage', icon: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z' },
    { href: '/dashboard/stock', name: { en: 'Stock', bn: 'স্টক' }, needs: 'stock.manage', icon: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10' },
    { href: '/dashboard/purchases', name: { en: 'Buying', bn: 'মাল কেনা' }, needs: 'purchase.manage', icon: 'M2 5h12v11H2zM14 9h4l4 4v3h-8M6 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4M18 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4' },
    { href: '/dashboard/offers', name: { en: 'Offers', bn: 'অফার ও কুপন' }, needs: 'offer.manage', icon: 'M3 12V4h8l10 10-8 8zM7.500 8.500h.01' },
    { href: '/dashboard/reviews', name: { en: 'Reviews', bn: 'রিভিউ' }, needs: 'review.manage', icon: 'm12 3 2.800 5.700 6.200.900-4.500 4.400 1.100 6.200L12 17.300l-5.600 2.900 1.100-6.200L3 9.600l6.200-.900z' },
  ] },
  { name: { en: 'Business', bn: 'হিসাব' }, items: [
    { href: '/dashboard/reports', name: { en: 'Reports', bn: 'রিপোর্ট' }, needs: 'report.view', icon: 'M4 20V10M10 20V4M16 20v-7M22 20H2' },
    { href: '/dashboard/expenses', name: { en: 'Expenses', bn: 'খরচ' }, needs: 'expense.manage', icon: 'M3 7h18v12H3zM3 11h18M7 15h4' },
    { href: '/dashboard/shifts', name: { en: 'Cash counts', bn: 'ক্যাশের হিসাব' }, needs: 'report.view', icon: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2' },
    { href: '/dashboard/staff', name: { en: 'Staff', bn: 'স্টাফ' }, needs: 'staff.manage', icon: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7M2 20a7 7 0 0 1 14 0M16 4.500a3.500 3.500 0 0 1 0 6M18 14a7 7 0 0 1 4 6' },
    { href: '/dashboard/activity', name: { en: 'Activity', bn: 'কে কী করেছে' }, needs: 'audit.view', icon: 'M8 6h13M8 12h13M8 18h13M3.500 6h.01M3.500 12h.01M3.500 18h.01' },
    { href: '/dashboard/backup', name: { en: 'Backup', bn: 'ব্যাকআপ' }, needs: 'settings.manage', icon: 'M4 6c0-1.700 3.600-3 8-3s8 1.300 8 3-3.600 3-8 3-8-1.300-8-3M4 6v12c0 1.700 3.600 3 8 3s8-1.300 8-3V6M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3' },
    { href: '/dashboard/settings', name: { en: 'Settings', bn: 'সেটিংস' }, needs: 'settings.manage', icon: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4M8 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4' },
  ] },
];
