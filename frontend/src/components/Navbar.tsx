import { Link } from 'react-router-dom';
import { ArrowUpRight, ShoppingBag } from 'lucide-react';
import BrandLogo from './BrandLogo';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
}

export default function Navbar({ cartCount, onOpenCart }: NavbarProps) {
  return (
    <header className="site-header">
      <nav className="page-wrap site-nav" aria-label="Main navigation">
        <BrandLogo />
        <div className="nav-links">
          <Link to="/">Discover</Link>
          <Link to="/?category=Laptop">Computers</Link>
          <Link to="/?category=Headphones">Audio</Link>
        </div>
        <div className="nav-actions">
          <span className="nav-note">A better way to find your fit.</span>
          <button onClick={onOpenCart} className="nav-bag" aria-label={`Shopping bag, ${cartCount} items`}>
            <ShoppingBag size={18} strokeWidth={1.7} /><span>Bag</span>
            {cartCount > 0 && <b>{cartCount}</b>}
          </button>
          <Link to="/search?q=university laptop&mode=semantic" className="nav-explore">Explore <ArrowUpRight size={15} /></Link>
        </div>
      </nav>
    </header>
  );
}
