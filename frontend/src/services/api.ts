import axios from 'axios';
import type { Product, SearchMode, SearchResponse } from '../types/product';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000',
  timeout: 30_000,
});

export async function getProducts(signal?: AbortSignal): Promise<Product[]> {
  const response = await api.get<Product[]>('/api/products', { signal });
  return response.data;
}

export async function getCategories(signal?: AbortSignal): Promise<string[]> {
  const response = await api.get<{ categories: string[] }>('/api/categories', { signal });
  return response.data.categories;
}

export async function getProduct(id: number, signal?: AbortSignal): Promise<Product> {
  const response = await api.get<Product>(`/api/products/${id}`, { signal });
  return response.data;
}

export async function searchProducts(
  query: string,
  mode: SearchMode,
  signal?: AbortSignal,
  limit = 100,
): Promise<SearchResponse> {
  const response = await api.post<SearchResponse>(`/api/search/${mode}`, { query, limit }, { signal });
  return response.data;
}

export function readableApiError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.error?.message;
    if (typeof detail === 'string') return detail;
    if (!error.response) return 'Could not reach StoreVXM. Check that the backend is running.';
    return `StoreVXM returned an error (${error.response.status}). Please try again.`;
  }
  return 'Something went wrong. Please try again.';
}
