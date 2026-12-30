import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Binary, Cable, Database, Headphones, Laptop, Smartphone, Tablet, type LucideIcon } from 'lucide-react';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';
import { getCategories, getProducts, readableApiError } from '../services/api';
import type { Product } from '../types/product';

const categoryIcons: Record<string, LucideIcon> = {
  Laptop,
  Smartphone,
  Tablet,
  Headphones,
  Accessories: Cable,
};

interface HomeProps {
  onAdd: (product: Product) => void;
}

export default function Home({ onAdd }: HomeProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeCategory = searchParams.get('category');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    Promise.all([getProducts(controller.signal), getCategories(controller.signal)])
      .then(([catalogue, availableCategories]) => {
        setProducts(catalogue);
        setCategories(availableCategories);
        setError('');
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) setError(readableApiError(reason));
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  const featured = useMemo(() => {
    if (!activeCategory) return products.slice(0, 4);
    return products.filter((product) => product.category.toLowerCase() === activeCategory.toLowerCase()).slice(0, 4);
  }, [products, activeCategory]);

  function openCategory(category: string) {
    const searchTerm = category === 'Accessories' ? 'useful accessories for my desk' : category.toLowerCase();
    navigate(`/search?q=${encodeURIComponent(searchTerm)}&mode=semantic&category=${encodeURIComponent(category)}`);
  }

  return (
    <>
      <main>
        <section className="page-wrap pt-8 sm:pt-12 lg:pt-16">
          <div className="hero-panel overflow-hidden rounded-[18px] px-5 py-7 sm:px-8 sm:py-9 lg:px-10 lg:py-10">
            <div className="hero-layout">
              <div className="hero-copy">
                <div className="mb-5 inline-flex items-center gap-2 border-b border-slate-400/50 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-950"><span className="size-1.5 rounded-full bg-[#c86d45]" />StoreVXM <span className="font-normal text-slate-500">/ a better way to browse</span></div>
                <h1 className="max-w-3xl text-[40px] font-semibold leading-[1.02] tracking-[-0.06em] text-slate-950 sm:text-5xl lg:text-[62px]">Search by need.<br /><span className="text-emerald-900">Choose with context.</span></h1>
                <p className="mt-4 max-w-xl text-sm leading-6 text-slate-600 sm:text-[15px]">Describe the job, constraints or setting. StoreVXM compares your request with 500 fictional electronics products using semantic and keyword search.</p>
                <div className="mt-6 max-w-2xl"><SearchBar large /></div>
                <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-2 text-xs text-slate-500"><span className="mr-1 font-semibold uppercase tracking-wider text-slate-400">Examples</span>{['headphones for a noisy commute', 'laptop for coding classes', 'tablet for handwritten notes'].map((suggestion) => <button key={suggestion} onClick={() => navigate(`/search?q=${encodeURIComponent(suggestion)}&mode=semantic`)} className="border border-slate-300/80 bg-white/55 px-2.5 py-1.5 transition hover:border-emerald-800 hover:text-emerald-950">{suggestion}</button>)}</div>
              </div>
              <aside className="hero-index-card" aria-label="Search system details">
                <div className="hero-index-header"><span><Database size={14} /> Index record</span><span>SF / 001</span></div>
                <div className="hero-vector-block"><div className="hero-vector-bars" aria-hidden="true">{[25, 46, 34, 67, 52, 78, 38, 60, 87, 48, 71, 30, 58, 80, 42, 66, 35, 75, 54, 89, 43, 62, 31, 70].map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}</div><p><Binary size={13} /> A simplified view of one embedding</p></div>
                <div className="hero-model"><span>MODEL</span><strong>all-MiniLM-L6-v2</strong><small>Sentence Transformers</small></div>
                <dl className="hero-index-facts"><div><dt>Products</dt><dd>500</dd></div><div><dt>Vector size</dt><dd>384</dd></div><div><dt>Distance</dt><dd>Cosine</dd></div></dl>
                <div className="hero-index-footer"><span>Two retrieval paths</span><b>Semantic <i /> Keyword</b></div>
              </aside>
            </div>
          </div>
          <div className="catalogue-note"><span>Catalogue note</span><p>Names, brands and products are synthetic. Search runs on the generated data stored in Qdrant.</p><span className="catalogue-note-mark">STOREVXM · 2026</span>
          </div>
        </section>

        <section className="page-wrap pt-16 sm:pt-20">
          <div className="section-heading"><div><p className="eyebrow">Browse your way</p><h2 className="section-title">Start with a category</h2></div><span className="hidden text-xs text-slate-400 sm:block">Good things, grouped simply <ArrowRight className="ml-1 inline" size={14} /></span></div>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((category, index) => {
              const Icon = categoryIcons[category] ?? Cable;
              const tones = ['bg-[#e6eee4]', 'bg-[#e6e9ef]', 'bg-[#eee9e1]', 'bg-[#e9e5ed]', 'bg-[#e6ecee]'];
              return <button onClick={() => openCategory(category)} key={category} className={`category-tile ${tones[index % tones.length]} group text-left`}><span className="flex items-start justify-between"><Icon size={21} strokeWidth={1.6} className="text-slate-700" /><ArrowRight size={15} className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-emerald-900" /></span><span className="mt-9 block text-sm font-semibold text-slate-900">{category}</span><span className="mt-1 block text-[11px] text-slate-500">Explore the edit</span></button>;
            })}
          </div>
        </section>

        <section className="page-wrap pt-16 sm:pt-20">
          <div className="section-heading"><div><p className="eyebrow">A good place to begin</p><h2 className="section-title">{activeCategory ? `${activeCategory}, picked for you` : 'A few current favorites'}</h2></div><button onClick={() => navigate('/search?q=university%20and%20everyday%20tech&mode=semantic')} className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-900 hover:text-emerald-700">See all products <ArrowRight size={14} /></button></div>
          {error ? <div className="notice-error mt-6" role="alert">{error}</div> : loading ? <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <div key={i} className="aspect-[4/3] animate-pulse rounded-[22px] bg-slate-200" />)}</div> : featured.length ? <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">{featured.map((product) => <ProductCard key={product.id} product={product} onAdd={onAdd} />)}</div> : <p className="mt-6 rounded-2xl bg-white p-6 text-sm text-slate-500">Nothing in that category yet.</p>}
        </section>

        <section className="page-wrap pt-16 sm:pt-20">
          <div className="comparison-banner"><div className="max-w-xl"><p className="eyebrow text-emerald-200/70">A little more than matching words</p><h2 className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-white sm:text-3xl">Search for what you mean.</h2><p className="mt-3 text-sm leading-6 text-emerald-50/70">Compare semantic search with a classic keyword baseline. Same catalogue, two different ways to find a fit.</p></div><button onClick={() => navigate('/search?q=lightweight%20laptop%20with%20great%20battery%20for%20university&mode=semantic')} className="mt-6 inline-flex items-center gap-2 self-start rounded-full bg-white px-5 py-3 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-100 sm:mt-0">Try semantic search <ArrowRight size={15} /></button></div>
        </section>
      </main>
      <Footer />
    </>
  );
}
