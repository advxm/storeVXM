import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import ProductArtwork from './ProductArtwork';
import type { CartLine, Product } from '../types/product';

interface CartPanelProps {
  lines: CartLine[];
  open: boolean;
  onClose: () => void;
  onQuantity: (productId: number, quantity: number) => void;
  onRemove: (productId: number) => void;
}

export default function CartPanel({ lines, open, onClose, onQuantity, onRemove }: CartPanelProps) {
  if (!open) return null;
  const total = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  return (
    <div className="fixed inset-0 z-50">
      <button className="absolute inset-0 bg-slate-950/35 backdrop-blur-[2px]" onClick={onClose} aria-label="Close cart" />
      <aside className="absolute bottom-0 right-0 top-0 flex w-full max-w-md flex-col bg-[#fbfcf9] shadow-2xl" aria-label="Shopping cart">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Your selection</p><h2 className="mt-1 text-xl font-bold tracking-tight text-slate-950">Bag <span className="text-slate-400">({count})</span></h2></div>
          <button onClick={onClose} className="grid size-10 place-items-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100" aria-label="Close shopping cart"><X size={18} /></button>
        </div>
        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center"><span className="grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald-800"><ShoppingBag size={25} /></span><h3 className="mt-5 text-lg font-semibold text-slate-900">Your bag is waiting</h3><p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">Add a few finds and they’ll be waiting right here.</p></div>
        ) : (
          <div className="flex-1 overflow-y-auto px-5 py-3">
            {lines.map(({ product, quantity }) => <CartItem key={product.id} product={product} quantity={quantity} onQuantity={onQuantity} onRemove={onRemove} />)}
          </div>
        )}
        <div className="border-t border-slate-200 px-6 py-5">
          <div className="mb-4 flex justify-between text-sm"><span className="text-slate-500">Subtotal</span><span className="font-bold text-slate-950">${total.toFixed(2)}</span></div>
          <button disabled className="w-full cursor-not-allowed rounded-full bg-slate-300 px-5 py-3.5 text-sm font-semibold text-white">Checkout not connected</button>
          <p className="mt-3 text-center text-[11px] text-slate-400">Academic demo · checkout is not connected</p>
        </div>
      </aside>
    </div>
  );
}

function CartItem({ product, quantity, onQuantity, onRemove }: { product: Product; quantity: number; onQuantity: (id: number, value: number) => void; onRemove: (id: number) => void }) {
  return (
    <div className="flex gap-4 border-b border-slate-100 py-4">
      <ProductArtwork product={product} className="size-20 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2"><div className="min-w-0"><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{product.brand}</p><h3 className="mt-1 truncate text-sm font-semibold text-slate-900">{product.name}</h3></div><button onClick={() => onRemove(product.id)} className="p-1 text-slate-400 hover:text-rose-600" aria-label={`Remove ${product.name}`}><Trash2 size={15} /></button></div>
        <div className="mt-3 flex items-center justify-between"><div className="flex items-center gap-1 rounded-full border border-slate-200 p-0.5"><button onClick={() => onQuantity(product.id, quantity - 1)} className="grid size-6 place-items-center rounded-full hover:bg-slate-100" aria-label="Decrease quantity"><Minus size={12} /></button><span className="w-5 text-center text-xs font-semibold">{quantity}</span><button onClick={() => onQuantity(product.id, quantity + 1)} className="grid size-6 place-items-center rounded-full hover:bg-slate-100" aria-label="Increase quantity"><Plus size={12} /></button></div><span className="text-sm font-bold text-slate-900">${(product.price * quantity).toFixed(2)}</span></div>
      </div>
    </div>
  );
}
