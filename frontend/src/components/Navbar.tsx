import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, Search, ShoppingBag, X } from 'lucide-react';
import BrandLogo from './BrandLogo';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
}

export default function Navbar({ cartCount, onOpenCart }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { key } = useLocation();
  useEffect(() => setMenuOpen(false), [key]);

  return (
    <header className="site-header">
      <nav className="page-wrap site-nav" aria-label="Main navigation">
        <BrandLogo />
        <div className="nav-links">
          <Link to="/#discover">Discover</Link>
          <Link to="/?category=Laptop">Computers</Link>
          <Link to="/?category=Headphones">Audio</Link>
        </div>
        <div className="nav-actions">
          <Link to="/search?q=useful technology&mode=semantic#search" className="nav-search" aria-label="Search the catalogue"><Search size={18} strokeWidth={1.7} /></Link>
          <button onClick={onOpenCart} className="nav-bag" aria-label={`Shopping bag, ${cartCount} items`}>
            <ShoppingBag size={18} strokeWidth={1.7} /><span>Bag</span>
            <b>{cartCount}</b>
          </button>
          <Link to="/search?q=university laptop&mode=semantic" className="nav-explore">Explore <ArrowUpRight size={15} /></Link>
          <button className="nav-menu-toggle" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? <X size={19} /> : <Menu size={19} />}</button>
        </div>
      </nav>
      {menuOpen && (
        <div className="mobile-menu">
          <Link to="/#discover">Discover <ArrowUpRight size={15} /></Link>
          <Link to="/?category=Laptop">Computers <ArrowUpRight size={15} /></Link>
          <Link to="/?category=Headphones">Audio <ArrowUpRight size={15} /></Link>
          <Link to="/search?q=useful technology&mode=semantic#search">Search all finds <ArrowUpRight size={15} /></Link>
        </div>
      )}
    </header>
  );
}
