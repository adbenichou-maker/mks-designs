import { getCollection, type CollectionEntry } from 'astro:content';
import { url } from './url';

export type Product = CollectionEntry<'products'>;

export async function getTshirts(): Promise<Product[]> {
  const items = await getCollection('products', ({ data }) => data.category === 't-shirt');
  return items.sort((a, b) => a.data.order - b.data.order);
}

export const productUrl = (product: Product) => url(`/t-shirts/${product.id}/`);
