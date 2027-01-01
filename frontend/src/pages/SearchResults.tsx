import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowDownWideNarrow, ArrowLeft, ArrowRight, Check, GitCompareArrows, SlidersHorizontal, Sparkles } from 'lucide-react';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';
import { usePageScroll } from '../hooks/usePageScroll';
import { getCategories, readableApiError, searchProducts } from '../services/api';
import type { Product, SearchMode, SearchResult } from '../types/product';

interface SearchResultsProps {
  onAdd: (product: Product) => void;
}

type SortOption = 'relevance' | 'price-low' | 'price-high' | 'name';
const PAGE_SIZE = 12;

export default function SearchResults({ onAdd }: SearchResultsProps) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const query = params.get('q')?.trim() ?? '';
  const requestedMode = params.get('mode');
  const mode: SearchMode = requestedMode === 'keyword' ? 'keyword' : 'semantic';
  const [results, setResults] = useState<SearchResult[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [category, setCategory] = useState(params.get('category') ?? 'All categories');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState<SortOption>('relevance');
  const [page, setPage] = useState(1);
  const [compareOpen, setCompareOpen] = useState(false);
  const [comparison, setComparison] = useState<{ semantic: SearchResult[]; keyword: SearchResult[] } | null>(null);
  const [compareLoading, setCompareLoading] = useState(false);
  const [compareError, setCompareError] = useState('');
  const [loading, setLoading] = useState(Boolean(query));
  const [error, setError] = useState('');
  const grid = useRef<HTMLDivElement>(null);

  usePageScroll({ section: query ? 'results' : '' });

  function changePage(nextPage: number) {
    setPage(nextPage);
    // Let the grid resize first, especially on a shorter last page.
    requestAnimationFrame(() => {
      grid.current?.focus({ preventScroll: true });
      grid.current?.scrollIntoView({ block: 'start' });
    });
  }

  function changeMode(nextMode: SearchMode) {
    const nextParams = new URLSearchParams(params);
    nextParams.set('mode', nextMode);
    navigate(`/search?${nextParams.toString()}#search`);
  }

  useEffect(() => setCategory(params.get('category') ?? 'All categories'), [params]);

  useEffect(() => {
    const controller = new AbortController();
    getCategories(controller.signal).then(setCategories).catch(() => undefined);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!query) {
      setResults([]);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setError('');
    searchProducts(query, mode, controller.signal)
      .then((response) => setResults(response.results))
      .catch((reason: unknown) => { if (!controller.signal.aborted) setError(readableApiError(reason)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [query, mode]);

  useEffect(() => {
    if (!compareOpen || !query) return;
    const controller = new AbortController();
    setCompareLoading(true);
    setCompareError('');
    Promise.all([
      searchProducts(query, 'semantic', controller.signal, 5),
      searchProducts(query, 'keyword', controller.signal, 5),
    ])
      .then(([semantic, keyword]) => setComparison({ semantic: semantic.results, keyword: keyword.results }))
      .catch((reason: unknown) => { if (!controller.signal.aborted) setCompareError(readableApiError(reason)); })
      .finally(() => { if (!controller.signal.aborted) setCompareLoading(false); });
    return () => controller.abort();
  }, [query, compareOpen]);

  useEffect(() => setPage(1), [query, mode, category, maxPrice, sort]);

  const visibleResults = useMemo(() => {
    const ceiling = Number(maxPrice);
    const filtered = results.filter((item) =>
      (category === 'All categories' || item.category === category) &&
      (!maxPrice || (Number.isFinite(ceiling) && item.price <= ceiling)),
    );
    const sorted = [...filtered];
    if (sort === 'price-low') sorted.sort((a, b) => a.price - b.price);
    if (sort === 'price-high') sorted.sort((a, b) => b.price - a.price);
    if (sort === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name));
    return sorted;
  }, [results, category, maxPrice, sort]);
  const pageCount = Math.max(1, Math.ceil(visibleResults.length / PAGE_SIZE));
  const pageResults = visibleResults.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <main className="page-wrap min-h-[65vh] pt-8 sm:pt-12">
        <div className="mx-auto max-w-4xl text-center">
          <p className="eyebrow">The search edit</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.055em] text-slate-950 sm:text-4xl">A better fit is out there.</h1>
          <div id="search" className="mx-auto mt-6 max-w-3xl text-left"><SearchBar initialQuery={query} initialMode={mode} onModeChange={changeMode} /></div>
        </div>

        <div id="results" className="mt-8 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
          <div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Results for</p><p className="mt-1 text-lg font-semibold tracking-tight text-slate-900">“{query || 'Tell us what you’re looking for'}”</p></div>
          <div className={`mode-pill ${mode === 'semantic' ? 'mode-pill-green' : 'mode-pill-gray'}`}><span className="grid size-6 place-items-center rounded-full bg-white/70">{mode === 'semantic' ? <Sparkles size={13} /> : <Check size={13} />}</span>{mode === 'semantic' ? 'Semantic search' : 'Keyword search'}</div>
        </div>

        <div className="mt-5 flex flex-col gap-6 lg:flex-row">
          <aside className="h-fit w-full shrink-0 rounded-[22px] border border-slate-200 bg-white/75 p-4 lg:sticky lg:top-24 lg:w-60">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900"><SlidersHorizontal size={15} /> Refine results</div>
            <label className="mt-5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">Category</label>
            <select value={category} onChange={(event) => setCategory(event.target.value)} className="filter-control mt-2">
              <option>All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}
            </select>
            <label htmlFor="max-price" className="mt-5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">Max price</label>
            <div className="relative mt-2"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">$</span><input id="max-price" type="number" min="1" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} placeholder="Any price" className="filter-control pl-7" /></div>
            {maxPrice && <button onClick={() => setMaxPrice('')} className="mt-2 text-xs font-semibold text-emerald-800 hover:text-emerald-600">Clear price filter</button>}
            <div className="mt-5 rounded-xl bg-[#f0f3ef] p-3"><p className="text-[11px] font-semibold text-slate-700">Search mode matters</p><p className="mt-1 text-[11px] leading-4 text-slate-500">Switch above to compare intent-based matches with literal word matching.</p></div>
          </aside>

          <section className="min-w-0 flex-1" aria-live="polite">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-slate-500">{loading ? 'Searching the catalogue…' : `${visibleResults.length} ${visibleResults.length === 1 ? 'find' : 'finds'}${visibleResults.length ? ` · page ${page} of ${pageCount}` : ''}`}</p><div className="flex items-center gap-2"><button onClick={() => setCompareOpen((open) => !open)} disabled={loading || !query} className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-400 disabled:opacity-50"><GitCompareArrows size={14} />{compareOpen ? 'Hide comparison' : 'Compare both'}</button><label className="flex items-center gap-2 text-xs text-slate-500"><ArrowDownWideNarrow size={14} /><span className="hidden sm:inline">Sort by</span><select value={sort} onChange={(event) => setSort(event.target.value as SortOption)} className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none"><option value="relevance">Relevance</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name</option></select></label></div></div>
            {compareOpen && <ComparisonPanel comparison={comparison} loading={compareLoading} error={compareError} />}
            {error ? (
              <div className="notice-error" role="alert">{error}<p className="mt-2 text-xs">Check that the API and, for semantic mode, Qdrant are running.</p></div>
            ) : loading ? (
              <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <div key={i} className="aspect-[4/3] animate-pulse rounded-[22px] bg-slate-200" />)}</div>
            ) : visibleResults.length ? (
              <>
                <div ref={grid} tabIndex={-1} className="results-grid grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3">
                  {pageResults.map((product) => <ProductCard key={product.id} product={product} onAdd={onAdd} showSimilarity={mode === 'semantic'} />)}
                </div>
                {pageCount > 1 && (
                  <div className="mt-8 flex items-center justify-center gap-4 border-t border-slate-200 pt-5">
                    <button onClick={() => changePage(page - 1)} disabled={page === 1} className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"><ArrowLeft size={13} /> Previous</button>
                    <span className="text-xs tabular-nums text-slate-500">{page} / {pageCount}</span>
                    <button onClick={() => changePage(page + 1)} disabled={page === pageCount} className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40">Next <ArrowRight size={13} /></button>
                  </div>
                )}
              </>
            ) : (
              <div className="empty-state"><span className="grid size-12 place-items-center rounded-full bg-slate-100 text-slate-500"><SearchFallbackIcon /></span><h2 className="mt-4 text-lg font-semibold text-slate-900">No close matches yet</h2><p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">Try a broader phrase, switch search mode, or clear a filter to see more of the catalogue.</p></div>
            )}
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}

function ComparisonPanel({ comparison, loading, error }: { comparison: { semantic: SearchResult[]; keyword: SearchResult[] } | null; loading: boolean; error: string }) {
  return (
    <section className="comparison-panel mb-6" aria-label="Search method comparison">
      <div className="comparison-heading"><div><p className="eyebrow">Same query · two retrieval methods</p><h2>See what changes</h2></div><span className="compare-mark">Live comparison</span></div>
      {loading ? <div className="comparison-loading">Running the query through both search methods…</div> : error ? <div className="notice-error mt-4" role="alert">{error}</div> : comparison && <div className="comparison-columns">
        <ComparisonColumn title="Semantic" note="Embeds intent and product meaning. Higher cosine similarity ranks first." results={comparison.semantic} semantic />
        <ComparisonColumn title="Keyword" note="Matches terms across product text, then ranks with SQLite FTS5 BM25." results={comparison.keyword} />
      </div>}
    </section>
  );
}

function ComparisonColumn({ title, note, results, semantic = false }: { title: string; note: string; results: SearchResult[]; semantic?: boolean }) {
  return (
    <div className="comparison-column">
      <div className="comparison-column-head"><h3>{title}</h3><span>{results.length} top matches</span></div>
      <p className="comparison-note">{note}</p>
      {results.length ? <ol className="comparison-list">{results.map((result, index) => <li key={result.id}><span className="comparison-rank">{String(index + 1).padStart(2, '0')}</span><div className="min-w-0 flex-1"><Link to={`/products/${result.id}`} className="comparison-product">{result.name}</Link><span className="comparison-category">{result.category} · ${result.price.toFixed(2)}</span></div>{semantic && result.similarity !== null && <span className="comparison-score">{(result.similarity * 100).toFixed(0)}%</span>}</li>)}</ol> : <p className="comparison-empty">No matches returned for this method.</p>}
    </div>
  );
}

function SearchFallbackIcon() {
  return <ArrowDownWideNarrow size={18} />;
}
