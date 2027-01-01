import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Minus, Plus, ShieldCheck } from 'lucide-react';
import Footer from '../components/Footer';
import ProductArtwork from '../components/ProductArtwork';
import ProductCard from '../components/ProductCard';
import { usePageScroll } from '../hooks/usePageScroll';
import { getProduct, getProducts, readableApiError } from '../services/api';
import type { Product } from '../types/product';

interface ProductDetailsProps {
  onAdd: (product: Product) => void;
}

export default function ProductDetails({ onAdd }: ProductDetailsProps) {
  usePageScroll();
  const { id } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [related, setRelated] = useState<Product[]>([]);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const productId = Number(id);
    if (!Number.isInteger(productId) || productId < 1) {
      setError('That product could not be found.');
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setQuantity(1);
    getProduct(productId, controller.signal)
      .then((item) => {
        setProduct(item);
        setError('');
        getProducts(controller.signal).then((items) => setRelated(items.filter((other) => other.id !== item.id && other.category === item.category).slice(0, 4))).catch(() => setRelated([]));
      })
      .catch((reason: unknown) => { if (!controller.signal.aborted) setError(readableApiError(reason)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id]);

  if (loading) return <main className="page-wrap min-h-[65vh] pt-12"><div className="grid animate-pulse gap-8 lg:grid-cols-2"><div className="aspect-square rounded-[28px] bg-slate-200" /><div className="h-80 rounded-[28px] bg-slate-200" /></div></main>;
  if (error || !product) return <><main className="page-wrap min-h-[60vh] py-16"><Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-emerald-800"><ArrowLeft size={16} /> Back to discovery</Link><div className="notice-error mt-8">{error || 'Product not found.'}</div></main><Footer /></>;

  return (
    <>
      <main className="page-wrap py-8 sm:py-12">
        <Link to="/" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-emerald-800"><ArrowLeft size={15} /> All finds</Link>
        <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
          <div className="relative overflow-hidden rounded-[15px] bg-slate-100"><ProductArtwork product={product} className="aspect-square w-full sm:aspect-[1.1/1]" /><span className="absolute left-5 top-5 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-700">{product.category}</span></div>
          <div className="flex flex-col justify-center py-1 sm:py-5">
            <p className="eyebrow">{product.brand} · considered tech</p>
            <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.055em] text-slate-950 sm:text-4xl">{product.name}</h1>
            <p className="mt-5 text-[26px] font-semibold tracking-tight text-slate-900">${product.price.toFixed(2)}</p>
            <p className="mt-5 text-sm leading-7 text-slate-600">{product.description}</p>
            <div className="mt-6 border-y border-slate-200 py-5"><h2 className="text-xs font-semibold uppercase tracking-[0.13em] text-slate-500">Details worth knowing</h2><ul className="mt-3 grid gap-2.5 sm:grid-cols-2">{product.features.map((feature) => <li key={feature} className="flex items-start gap-2 text-sm text-slate-700"><Check size={15} className="mt-0.5 shrink-0 text-emerald-800" />{feature}</li>)}</ul></div>
            <div className="product-buy-row mt-6">
              <div className="quantity-stepper" aria-label="Quantity"><button onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Decrease quantity"><Minus size={15} /></button><span>{quantity}</span><button onClick={() => setQuantity((value) => value + 1)} aria-label="Increase quantity"><Plus size={15} /></button></div>
              <button onClick={() => { for (let count = 0; count < quantity; count += 1) onAdd(product); }} className="product-add-button"><Plus size={17} /> Add to bag · ${(product.price * quantity).toFixed(2)}</button>
            </div>
            <div className="mt-4 flex items-center gap-2 border-t border-slate-200 pt-4 text-[11px] text-slate-500"><ShieldCheck size={15} className="shrink-0 text-slate-700" />Catalogue details are provided for this StoreVXM demo.</div>
          </div>
        </div>
        {related.length > 0 && <section className="related-section"><div className="section-heading"><div><p className="eyebrow">A few things in the same orbit</p><h2 className="section-title">More from {product.category.toLowerCase()}.</h2></div><Link to={`/search?q=${encodeURIComponent(product.category)}&mode=semantic&category=${encodeURIComponent(product.category)}`} className="text-link">View category <ArrowLeft size={14} className="rotate-180" /></Link></div><div className="related-grid">{related.map((item) => <ProductCard key={item.id} product={item} onAdd={onAdd} />)}</div></section>}
      </main>
      <Footer />
    </>
  );
}
