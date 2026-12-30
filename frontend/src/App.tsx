import { useEffect, useState } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import CartPanel from './components/CartPanel';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import ProductDetails from './pages/ProductDetails';
import SearchResults from './pages/SearchResults';
import type { CartLine, Product } from './types/product';

const CART_KEY = 'smartfind-cart-v1';

function readCart(): CartLine[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(CART_KEY) ?? '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((line): line is CartLine =>
      line && typeof line === 'object' &&
      line.product && Number.isInteger(line.product.id) &&
      Number.isInteger(line.quantity) && line.quantity > 0,
    );
  } catch {
    return [];
  }
}

export default function App() {
  const [cart, setCart] = useState<CartLine[]>(readCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(''), 2600);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  function addProduct(product: Product) {
    setCart((current) => {
      const found = current.some((line) => line.product.id === product.id);
      return found
        ? current.map((line) => line.product.id === product.id ? { ...line, quantity: line.quantity + 1 } : line)
        : [...current, { product, quantity: 1 }];
    });
    setNotice(`${product.name} added to your bag`);
  }

  function updateQuantity(productId: number, quantity: number) {
    if (quantity <= 0) {
      setCart((current) => current.filter((line) => line.product.id !== productId));
      return;
    }
    setCart((current) => current.map((line) => line.product.id === productId ? { ...line, quantity } : line));
  }

  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0);
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#f7f8f5] text-slate-950">
        <Navbar cartCount={cartCount} onOpenCart={() => setCartOpen(true)} />
        <Routes>
          <Route path="/" element={<Home onAdd={addProduct} />} />
          <Route path="/search" element={<SearchResults onAdd={addProduct} />} />
          <Route path="/products/:id" element={<ProductDetails onAdd={addProduct} />} />
          <Route path="*" element={<main className="page-wrap py-24 text-center"><p className="eyebrow">That trail ends here</p><h1 className="mt-3 text-3xl font-semibold tracking-tight">We couldn’t find that page.</h1><Link to="/" className="mt-6 inline-flex rounded-full bg-emerald-950 px-5 py-3 text-sm font-semibold text-white">Back to discovery</Link></main>} />
        </Routes>
        <CartPanel lines={cart} open={cartOpen} onClose={() => setCartOpen(false)} onQuantity={updateQuantity} onRemove={(id) => setCart((current) => current.filter((line) => line.product.id !== id))} />
        {notice && <div className="fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full border border-emerald-900/10 bg-emerald-950 px-4 py-3 text-xs font-semibold text-white shadow-xl" role="status"><span className="grid size-5 place-items-center rounded-full bg-emerald-700"><Check size={12} /></span>{notice}<button onClick={() => setNotice('')} className="ml-1 text-emerald-200 hover:text-white" aria-label="Dismiss notification"><X size={14} /></button></div>}
      </div>
    </BrowserRouter>
  );
}
