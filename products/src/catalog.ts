export interface Product {
  id: number;
  name: string;
  price: number | null;
  description: string;
  photo: 'wheat' | 'brown' | 'atta' | null;
  isPublic: boolean;
}

export interface Catalog {
  products: Product[];
  suggestions: string[];
}

export const nameLimit = 80;

export function matchingSuggestions(catalog: Catalog, input: string) {
  const query = input.trim().toLowerCase();
  if (!query) return [];
  return catalog.suggestions.filter(name =>
    name.toLowerCase().includes(query) &&
    !catalog.products.some(product => product.name.toLowerCase() === name.toLowerCase())
  );
}
