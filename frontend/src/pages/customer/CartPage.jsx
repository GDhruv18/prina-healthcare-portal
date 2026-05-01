import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function CartPage() {
  const { items, updateQty, removeItem, clearCart, subtotal, gstTotal, total, itemCount } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notes, setNotes] = useState('');
  const [isUrgent, setIsUrgent] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('credit');
  const [placing, setPlacing] = useState(false);

  const fmt = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n);

  const placeOrder = async () => {
    if (items.length === 0) return toast.error('Cart is empty');
    setPlacing(true);
    try {
      const payload = {
        items: items.map(i => ({ productId: i.productId, quantity: i.quantity })),
        customerNotes: notes,
        isUrgent,
        paymentMethod,
        deliveryAddress: user?.address
      };
      const res = await api.post('/orders', payload);
      clearCart();
      toast.success('Order placed successfully!');
      navigate(`/orders/${res.data.order._id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-64 gap-4 text-center">
        <div className="text-6xl">🛒</div>
        <h2 className="text-xl font-bold text-slate-800">Your cart is empty</h2>
        <p className="text-slate-500 text-sm">Add medicines from the catalog to get started</p>
        <Link to="/catalog" className="btn-primary">Browse Medicines</Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold text-slate-900">Your Cart</h1>
        <button onClick={clearCart} className="text-sm text-red-500 hover:underline">Clear all</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Items */}
        <div className="lg:col-span-2 space-y-3">
          {items.map(item => (
            <div key={item.productId} className="card p-4 flex gap-4">
              <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center text-xl flex-shrink-0">💊</div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-slate-900 text-sm leading-tight">{item.name}</h3>
                <p className="text-xs text-slate-400">{item.composition} · {item.manufacturer}</p>
                <p className="text-xs text-slate-400 mt-0.5">{item.packSize}</p>
                <div className="flex items-center justify-between mt-2 gap-3">
                  <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden">
                    <button onClick={() => updateQty(item.productId, Math.max(item.minOrderQty, item.quantity - item.minOrderQty))}
                      className="px-2.5 py-1 text-slate-600 hover:bg-slate-100 font-bold text-sm">−</button>
                    <span className="px-3 text-sm font-semibold min-w-[2.5rem] text-center">{item.quantity}</span>
                    <button onClick={() => updateQty(item.productId, Math.min(item.stock, item.quantity + item.minOrderQty))}
                      className="px-2.5 py-1 text-slate-600 hover:bg-slate-100 font-bold text-sm">+</button>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-primary-900">{fmt(item.price * item.quantity)}</div>
                    <div className="text-xs text-slate-400">{fmt(item.price)}/unit</div>
                  </div>
                  <button onClick={() => removeItem(item.productId)} className="text-red-400 hover:text-red-600 text-lg">×</button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="space-y-4">
          <div className="card p-5 space-y-4">
            <h2 className="font-semibold text-slate-800">Order Summary</h2>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal ({itemCount} items)</span>
                <span>{fmt(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>GST</span>
                <span>{fmt(gstTotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span className="text-emerald-600 font-medium">Free</span>
              </div>
              <div className="border-t border-slate-100 pt-2 flex justify-between font-bold text-base text-slate-900">
                <span>Total</span>
                <span>{fmt(total)}</span>
              </div>
            </div>

            {/* Payment method */}
            <div>
              <label className="label">Payment Method</label>
              <select className="input text-sm" value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}>
                <option value="credit">Credit (Pay on delivery)</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="cheque">Cheque</option>
                <option value="upi">UPI</option>
              </select>
            </div>

            {/* Notes */}
            <div>
              <label className="label">Notes (optional)</label>
              <textarea className="input resize-none text-sm" rows={2}
                placeholder="Urgency, special instructions..."
                value={notes} onChange={e => setNotes(e.target.value)} />
            </div>

            {/* Urgent flag */}
            <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <input type="checkbox" id="urgent" checked={isUrgent} onChange={e => setIsUrgent(e.target.checked)}
                className="w-4 h-4 accent-amber-600" />
              <label htmlFor="urgent" className="text-sm text-amber-800 font-medium cursor-pointer">
                🚨 Mark as Urgent Order
              </label>
            </div>

            <button onClick={placeOrder} disabled={placing} className="btn-primary w-full justify-center py-3">
              {placing
                ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Placing Order...</>
                : `Place Order · ${fmt(total)}`
              }
            </button>

            <p className="text-xs text-slate-400 text-center">Order will be reviewed by admin before processing</p>
          </div>

          {/* Delivery address */}
          {user?.address?.city && (
            <div className="card p-4 text-sm">
              <div className="font-medium text-slate-700 mb-1">📍 Delivery Address</div>
              <div className="text-slate-500 text-xs leading-relaxed">
                {[user.address.street, user.address.city, user.address.state, user.address.pincode].filter(Boolean).join(', ')}
              </div>
              <Link to="/profile" className="text-primary-600 text-xs hover:underline mt-2 inline-block">Change address →</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
