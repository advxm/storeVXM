export type SearchMode = 'semantic' | 'keyword';

export interface Product {
  id: number;
  name: string;
  brand: string;
  category: string;
  price: number;
  description: string;
  features: string[];
  image: string;
}

export interface SearchResult extends Product {
  similarity: number | null;
}

export interface SearchResponse {
  mode: SearchMode;
  query: string;
  results: SearchResult[];
}

export interface CartLine {
  product: Product;
  quantity: number;
}
