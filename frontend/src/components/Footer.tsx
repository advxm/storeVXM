import BrandLogo from './BrandLogo';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="page-wrap footer-main">
        <div className="footer-brand"><BrandLogo /><p>Useful technology, thoughtfully found.</p><span>StoreVXM is an independent search and catalogue demo.</span></div>
        <div className="footer-links"><p className="footer-label">Explore</p><Link to="/#discover">Discover</Link><Link to="/?category=Laptop">Computers</Link><Link to="/?category=Headphones">Audio</Link><Link to="/search?q=useful technology&mode=semantic">All products <ArrowUpRight size={13} /></Link></div>
        <div className="footer-search"><p className="footer-label">A better way to find your fit</p><p>Describe what you need in everyday language. Semantic search looks for products that match the intent.</p><Link to="/search?q=lightweight laptop for university&mode=semantic">Try a search <ArrowUpRight size={14} /></Link></div>
      </div>
      <div className="footer-bottom"><div className="page-wrap"><span>© StoreVXM · Academic project</span><span>Product catalogue and brand names are synthetic.</span></div></div>
    </footer>
  );
}
