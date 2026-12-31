import { Platform } from 'react-native';
import type { Catalog, Product } from './catalog';

const host = Platform.OS === 'android' ? '10.0.2.2' : '127.0.0.1';
const base = process.env.EXPO_PUBLIC_API_URL ?? 'http://' + host + ':3000';

async function request<T>(path: string, method: string, body?: object): Promise<T> {
  const response = await fetch(base + path, {
    method,
    ...(body && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  });
  if (!response.ok) throw new Error('Request failed: ' + response.status);
  return response.json();
}

export const getCatalog = () => request<Catalog>('/products', 'GET');
export const addProduct = (name: string) => request<Product>('/products', 'POST', { name });
export const changeVisibility = (product: Product) =>
  request<Product>('/products/' + product.id, 'PATCH', { isPublic: !product.isPublic });
