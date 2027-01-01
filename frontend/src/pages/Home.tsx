import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Cable, Headphones, Laptop, Smartphone, Tablet, type LucideIcon } from 'lucide-react';
import Footer from '../components/Footer';
import ProductArtwork from '../components/ProductArtwork';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';
import { usePageScroll } from '../hooks/usePageScroll';
import { getCategories, getProducts, readableApiError } from '../services/api';
import type { Product } from '../types/product';

const categoryIcons: Record<string, LucideIcon> = {
  Laptop,
  Smartphone,
  Tablet,
  Headphones,
  Accessories: Cable,
};

const categoryNotes: Record<string, string> = {
  Laptop: 'Work, study, create',
  Smartphone: 'A little more capable',
  Tablet: 'Room to think',
  Headphones: 'Find your quiet',
  Accessories: 'The useful extras',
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

  // The category list above the products changes height when the catalogue arrives.
  usePageScroll({ section: activeCategory ? 'featured' : '', ready: !activeCategory || !loading });

  useEffect(() => {
    const controller = new AbortController();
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
  const spotlight = featured[0] ?? products[0];

  function openCategory(category: string) {
    const searchTerm = category === 'Accessories' ? 'useful accessories for my desk' : category.toLowerCase();
    navigate(`/search?q=${encodeURIComponent(searchTerm)}&mode=semantic&category=${encodeURIComponent(category)}`);
  }

  function searchFor(query: string) {
    navigate(`/search?q=${encodeURIComponent(query)}&mode=semantic`);
  }

  return (
    <>
      <main>
        <section className="page-wrap home-hero-wrap">
          <div className="home-hero">
            <div className="home-hero-copy">
              <p className="hero-kicker"><span /> Technology, thoughtfully found</p>
              <h1>Technology<br />with <em>good sense.</em></h1>
              <p className="home-hero-intro">The useful things, thoughtfully brought together. Tell us what you need and we’ll help you find your way.</p>
              <div className="home-search"><SearchBar large /></div>
              <div className="home-suggestions">
                <span>Try a search</span>
                {['Quiet headphones for the train', 'A laptop for design school', 'Tablet for handwritten notes'].map((suggestion) => (
                  <button key={suggestion} onClick={() => searchFor(suggestion)}>{suggestion}<ArrowRight size={13} /></button>
                ))}
              </div>
            </div>

            <div className="home-hero-stage" aria-label={spotlight ? `Featured product: ${spotlight.name}` : 'Featured product collection'}>
              <div className="stage-label"><span>THE EVERYDAY EDIT</span><span>NO. 01</span></div>
              <div className="stage-orbit stage-orbit-one" />
              <div className="stage-orbit stage-orbit-two" />
              {spotlight ? (
                <div className="stage-artwork"><ProductArtwork product={spotlight} /></div>
              ) : (
                <div className={`stage-placeholder${loading ? ' is-loading' : ''}`}><span>Considered things<br />for everyday life.</span></div>
              )}
              <div className="stage-caption">
                <div><span>FEATURED FIND</span><strong>{spotlight?.name ?? 'A more thoughtful way to shop'}</strong></div>
                {spotlight && <span className="stage-price">${spotlight.price.toFixed(2)}</span>}
              </div>
              <span className="stage-side-note">A considered collection, made to be useful.</span>
              {spotlight && (
                <Link to={`/products/${spotlight.id}`} aria-label={`View ${spotlight.name}`} className="absolute inset-0 z-10 focus-visible:outline-offset-[-4px]" />
              )}
            </div>
          </div>
          <div className="hero-footnote"><span>500 products in the catalogue</span><i /><span>{categories.length || 5} categories to explore</span><i /><span>Search by need, not just product name</span></div>
        </section>

        <section id="discover" className="page-wrap category-section">
          <div className="section-heading"><div><p className="eyebrow">A place to start</p><h2 className="section-title">Browse by what you need.</h2></div><span className="section-aside">A small edit for a lot of everyday life.</span></div>
          <div className="category-list">
            {categories.map((category, index) => {
              const Icon = categoryIcons[category] ?? Cable;
              return (
                <button onClick={() => openCategory(category)} key={category} className="category-row group">
                  <span className="category-number">0{index + 1}</span>
                  <span className="category-icon"><Icon size={19} strokeWidth={1.6} /></span>
                  <span className="category-copy"><strong>{category}</strong><small>{categoryNotes[category] ?? 'Find a better fit'}</small></span>
                  <ArrowRight size={18} className="category-arrow" />
                </button>
              );
            })}
          </div>
        </section>

        <section id="featured" className="page-wrap featured-section">
          <div className="section-heading"><div><p className="eyebrow">Worth a closer look</p><h2 className="section-title">{activeCategory ? `${activeCategory}, picked for you` : 'A few good places to begin.'}</h2></div><button onClick={() => navigate('/search?q=useful everyday technology&mode=semantic')} className="text-link">See the full collection <ArrowRight size={15} /></button></div>
          {error ? <div className="notice-error mt-6" role="alert">{error}</div> : loading ? <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <div key={i} className="aspect-[4/3] animate-pulse rounded-sm bg-[#e8e8e3]" />)}</div> : featured.length ? <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">{featured.map((product) => <ProductCard key={product.id} product={product} onAdd={onAdd} />)}</div> : <p className="mt-6 bg-white p-6 text-sm text-slate-500">Nothing in that category yet.</p>}
        </section>

        <section className="page-wrap comparison-section">
          <div className="comparison-banner"><div className="comparison-banner-index">A DIFFERENT KIND OF SEARCH <span>02 / 02</span></div><div className="comparison-banner-content"><div><p className="eyebrow text-[#c8d5cc]">Search beyond the exact words</p><h2>Find what you mean.</h2><p>Describe the moment, the task, or the one thing you need it to do. We’ll look for the fit.</p></div><button onClick={() => navigate('/search?q=lightweight laptop with great battery for university&mode=semantic')} className="comparison-cta">Try semantic search <ArrowRight size={16} /></button></div></div>
        </section>
      </main>
      <Footer />
    </>
  );
}
