import { getProducts } from '@/lib/catalog';

export const dynamic = 'force-static';
export const revalidate = 30;

/** The list that lib/products.ts reads. */
export const GET = async () => Response.json(await getProducts());
