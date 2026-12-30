import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import type { SearchMode } from '../types/product';

interface SearchBarProps {
  initialQuery?: string;
  initialMode?: SearchMode;
  large?: boolean;
  onModeChange?: (mode: SearchMode) => void;
}

export default function SearchBar({ initialQuery = '', initialMode = 'semantic', large = false, onModeChange }: SearchBarProps) {
  const [query, setQuery] = useState(initialQuery);
  const [mode, setMode] = useState<SearchMode>(initialMode);
  const navigate = useNavigate();

  useEffect(() => setQuery(initialQuery), [initialQuery]);
  useEffect(() => setMode(initialMode), [initialMode]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = query.trim();
    if (!cleaned) return;
    navigate(`/search?q=${encodeURIComponent(cleaned)}&mode=${mode}`);
  }

  function selectMode(nextMode: SearchMode) {
    setMode(nextMode);
    onModeChange?.(nextMode);
  }

  return (
    <form onSubmit={submit} className="w-full">
      <div className={`search-shell ${large ? 'p-2.5 sm:p-3' : 'p-2'}`}>
        <div className="flex items-center gap-3 px-3 sm:px-4">
          <Search className="shrink-0 text-emerald-800" size={large ? 21 : 18} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={large ? 'Try “light laptop for design school”' : 'Search products in your own words'}
            aria-label="Search products"
            className={`min-w-0 flex-1 bg-transparent text-slate-900 outline-none placeholder:text-slate-400 ${large ? 'py-3.5 text-sm sm:text-base' : 'py-2.5 text-sm'}`}
            maxLength={512}
          />
          <button type="submit" disabled={!query.trim()} className="flex shrink-0 items-center gap-2 rounded-full bg-emerald-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40 sm:px-5">
            <span className="hidden sm:inline">Search</span><ArrowRight size={17} />
          </button>
        </div>
        <div className="mt-1 flex items-center justify-between border-t border-slate-100 px-2 pt-2 sm:px-3">
          <div className="inline-flex rounded-full bg-slate-100 p-1" aria-label="Search mode">
            <button type="button" onClick={() => selectMode('semantic')} className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${mode === 'semantic' ? 'bg-white text-emerald-950 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`} aria-pressed={mode === 'semantic'}>Semantic</button>
            <button type="button" onClick={() => selectMode('keyword')} className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${mode === 'keyword' ? 'bg-white text-emerald-950 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`} aria-pressed={mode === 'keyword'}>Keyword</button>
          </div>
          <span className="hidden text-[11px] text-slate-400 sm:block">{mode === 'semantic' ? 'Understands intent and context' : 'Matches words and phrases'}</span>
        </div>
      </div>
    </form>
  );
}
