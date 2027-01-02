'use client';

import { createContext, useContext } from 'react';
import type { ShopCategory } from '@/lib/categories';

const Context = createContext<ShopCategory[]>([]);
/** The shop's categories for the parts that run in the browser. */
export const CategoriesProvider = ({ list, children }: { list: ShopCategory[]; children: React.ReactNode }) => <Context value={list}>{children}</Context>;
export const useCategories = () => useContext(Context);
