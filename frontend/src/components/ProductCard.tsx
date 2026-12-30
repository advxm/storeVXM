import { Link } from 'react-router-dom';
import { ArrowUpRight, Plus } from 'lucide-react';
import ProductArtwork from './ProductArtwork';
import type { Product, SearchResult } from '../types/product';

interface ProductCardProps {
  product: Product | SearchResult;
  onAdd: (product: Product) => void;
  showSimilarity?: boolean;
}

export default function ProductCard({ product, onAdd, showSimilarity = false }: ProductCardProps) {
  const similarity = 'similarity' in product ? product.similarity : null;
  return (
    <article className="product-card group">
      <Link to={`/products/${product.id}`} className="relative block overflow-hidden rounded-[14px] bg-slate-100" aria-label={`View ${product.name}`}>
        <ProductArtwork product={product} className="aspect-[4/3] transition duration-500 group-hover:scale-[1.035]" />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-600 backdrop-blur">{product.category}</span>
        {showSimilarity && similarity !== null && <span className="absolute bottom-3 left-3 rounded-full bg-emerald-950/90 px-2.5 py-1 text-[11px] font-semibold text-white">{Math.round(similarity * 100)}% match</span>}
        <span className="absolute bottom-3 right-3 grid size-9 translate-y-2 place-items-center rounded-full bg-white text-slate-900 opacity-0 shadow-sm transition group-hover:translate-y-0 group-hover:opacity-100"><ArrowUpRight size={16} /></span>
      </Link>
      <div className="px-1 pt-3.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-slate-400">{product.brand}</p>
        <Link to={`/products/${product.id}`} className="mt-1 block truncate text-sm font-semibold text-slate-900 hover:text-emerald-800">{product.name}</Link>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-base font-bold tracking-tight text-slate-950">${product.price.toFixed(2)}</span>
          <button onClick={() => onAdd(product)} className="grid size-8 place-items-center rounded-full border border-slate-200 text-slate-600 transition hover:border-emerald-900 hover:bg-emerald-950 hover:text-white" aria-label={`Add ${product.name} to bag`}><Plus size={16} /></button>
        </div>
      </div>
    </article>
  );
}
