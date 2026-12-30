import { Link } from 'react-router-dom';
import { ArrowUpRight, ShoppingBag } from 'lucide-react';
import BrandLogo from './BrandLogo';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
}

export default function Navbar({ cartCount, onOpenCart }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-[#f7f8f5]/90 backdrop-blur-xl">
      <nav className="page-wrap flex h-[76px] items-center justify-between" aria-label="Main navigation">
        <BrandLogo />
        <div className="hidden items-center gap-8 text-sm font-medium text-slate-600 sm:flex">
          <Link to="/" className="transition hover:text-emerald-800">Discover</Link>
          <Link to="/?category=Laptop" className="transition hover:text-emerald-800">Computers</Link>
          <Link to="/?category=Headphones" className="transition hover:text-emerald-800">Audio</Link>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden items-center rounded-full bg-white px-3 py-2 text-xs font-semibold text-slate-500 ring-1 ring-slate-200 sm:flex">Demo store</span>
          <button onClick={onOpenCart} className="relative grid size-11 place-items-center rounded-full border border-slate-200 bg-white text-slate-800 transition hover:border-slate-300 hover:bg-slate-50" aria-label={`Shopping bag, ${cartCount} items`}>
            <ShoppingBag size={19} />
            {cartCount > 0 && <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-emerald-800 text-[10px] font-bold text-white">{cartCount}</span>}
          </button>
          <Link to="/search?q=university%20laptop&mode=semantic" className="hidden items-center gap-1 rounded-full bg-emerald-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 md:flex">Explore <ArrowUpRight size={15} /></Link>
        </div>
      </nav>
    </header>
  );
}
