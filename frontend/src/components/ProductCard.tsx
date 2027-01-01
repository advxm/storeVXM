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
      <Link to={`/products/${product.id}`} className="product-card-image" aria-label={`View ${product.name}`}>
        <ProductArtwork product={product} className="aspect-[4/3] transition duration-500 group-hover:scale-[1.025]" />
        <span className="product-card-category">{product.category}</span>
        {showSimilarity && similarity !== null && <span className="product-card-match">{Math.round(similarity * 100)}% match</span>}
        <span className="product-card-open" aria-hidden="true"><ArrowUpRight size={16} /></span>
      </Link>
      <div className="product-card-info">
        <div className="product-card-titleline">
          <div className="min-w-0">
            <p className="product-card-brand">{product.brand}</p>
            <Link to={`/products/${product.id}`} className="product-card-name">{product.name}</Link>
          </div>
          <span className="product-card-price">${product.price.toFixed(2)}</span>
        </div>
        <div className="product-card-actions"><span>Made to be useful.</span><button onClick={() => onAdd(product)} aria-label={`Add ${product.name} to bag`}><Plus size={15} /> Add to bag</button></div>
      </div>
    </article>
  );
}
