import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const statusColor = {
  pending: 'bg-amber-100 text-amber-700 border-amber-200',
  approved: 'bg-blue-100 text-blue-700 border-blue-200',
  processing: 'bg-purple-100 text-purple-700 border-purple-200',
  shipped: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  delivered: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
  rejected: 'bg-red-100 text-red-700 border-red-200',
};

const STATUS_STEPS = ['pending', 'approved', 'processing', 'shipped', 'delivered'];

export default function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    api.get(`/orders/${id}`).then(r => setOrder(r.data.order)).catch(() => navigate('/orders')).finally(() => setLoading(false));
  }, [id, navigate]);

  const cancelOrder = async () => {
    if (!window.confirm('Cancel this order?')) return;
    setCancelling(true);
    try {
      await api.delete(`/orders/${id}`, { data: { reason: 'Cancelled by customer' } });
      toast.success('Order cancelled');
      setOrder(p => ({ ...p, status: 'cancelled' }));
    } catch (err) {
      toast.error(err.response?.data?.error || 'Cannot cancel order');
    } finally { setCancelling(false); }
  };

  const downloadInvoice = () => {
    window.open(`/api/invoices/${id}`, '_blank');
  };

  const fmt = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n);

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-3 border-primary-200 border-t-primary-700 rounded-full animate-spin" /></div>;
  if (!order) return null;

  const currentStep = STATUS_STEPS.indexOf(order.status);
  const isCancelled = ['cancelled', 'rejected'].includes(order.status);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <button onClick={() => navigate('/orders')} className="text-sm text-slate-400 hover:text-slate-600 mb-2 flex items-center gap-1">← Back to orders</button>
          <h1 className="text-2xl font-display font-bold text-slate-900">Order {order.orderNumber}</h1>
          <p className="text-slate-400 text-sm mt-0.5">{new Date(order.createdAt).toLocaleString('en-IN')}</p>
        </div>
        <div className="flex gap-2 flex-wrap justify-end">
          {['approved', 'processing', 'shipped', 'delivered'].includes(order.status) && (
            <button onClick={downloadInvoice} className="btn-secondary text-sm">📄 Invoice</button>
          )}
          {['pending', 'approved'].includes(order.status) && (
            <button onClick={cancelOrder} disabled={cancelling} className="btn-danger text-sm">
              {cancelling ? 'Cancelling...' : 'Cancel Order'}
            </button>
          )}
        </div>
      </div>

      {/* Status progress */}
      {!isCancelled && (
        <div className="card p-5">
          <h2 className="font-semibold text-slate-800 mb-4">Order Status</h2>
          <div className="flex items-center gap-0">
            {STATUS_STEPS.map((step, i) => (
              <div key={step} className="flex items-center flex-1 last:flex-none">
                <div className={`flex flex-col items-center gap-1 ${i === STATUS_STEPS.length - 1 ? '' : 'flex-1'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all
                    ${i < currentStep ? 'bg-emerald-500 border-emerald-500 text-white'
                      : i === currentStep ? 'bg-primary-700 border-primary-700 text-white'
                      : 'bg-white border-slate-200 text-slate-400'}`}>
                    {i < currentStep ? '✓' : i + 1}
                  </div>
                  <span className={`text-xs font-medium capitalize ${i <= currentStep ? 'text-primary-700' : 'text-slate-400'}`}>
                    {step}
                  </span>
                </div>
                {i < STATUS_STEPS.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-1 mb-4 ${i < currentStep ? 'bg-emerald-400' : 'bg-slate-200'}`} />
                )}
              </div>
            ))}
          </div>
          {order.trackingNumber && (
            <div className="mt-3 p-3 bg-blue-50 rounded-lg text-sm">
              <span className="font-medium text-blue-800">Tracking: </span>
              <span className="text-blue-600 font-mono">{order.trackingNumber}</span>
              {order.courierPartner && <span className="text-blue-500"> via {order.courierPartner}</span>}
            </div>
          )}
        </div>
      )}

      {isCancelled && (
        <div className="card p-4 bg-red-50 border border-red-200">
          <div className="font-semibold text-red-800 mb-1">Order {order.status.charAt(0).toUpperCase() + order.status.slice(1)}</div>
          {order.rejectionReason && <p className="text-red-600 text-sm">{order.rejectionReason}</p>}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Items */}
        <div className="lg:col-span-2 card">
          <div className="p-4 border-b border-slate-100">
            <h2 className="font-semibold text-slate-800">Order Items ({order.items?.length})</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {order.items?.map((item, i) => (
              <div key={i} className="p-4 flex gap-3">
                <div className="w-9 h-9 bg-primary-100 rounded-lg flex items-center justify-center text-base flex-shrink-0">💊</div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-slate-900 text-sm">{item.productSnapshot?.name}</div>
                  <div className="text-xs text-slate-400">{item.productSnapshot?.composition}</div>
                  <div className="text-xs text-slate-400">{item.productSnapshot?.manufacturer} · {item.productSnapshot?.packSize}</div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-sm font-bold text-slate-900">{fmt(item.totalPrice)}</div>
                  <div className="text-xs text-slate-400">{item.quantity} × {fmt(item.unitPrice)}</div>
                  <div className="text-xs text-slate-300">GST {item.gstRate}%</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div className="space-y-4">
          <div className="card p-5 space-y-3">
            <h2 className="font-semibold text-slate-800">Price Breakdown</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-slate-600"><span>Subtotal</span><span>{fmt(order.subtotal)}</span></div>
              <div className="flex justify-between text-slate-600"><span>GST</span><span>{fmt(order.gstTotal)}</span></div>
              <div className="flex justify-between text-slate-600"><span>Shipping</span><span className="text-emerald-600">Free</span></div>
              <div className="border-t border-slate-100 pt-2 flex justify-between font-bold text-base">
                <span>Total</span><span>{fmt(order.totalAmount)}</span>
              </div>
            </div>
            <div className={`text-xs px-3 py-2 rounded-lg border font-medium capitalize ${statusColor[order.paymentStatus] || 'bg-slate-100 text-slate-600 border-slate-200'}`}>
              Payment: {order.paymentStatus} · {order.paymentMethod?.replace('_', ' ')}
            </div>
          </div>

          {order.deliveryAddress?.city && (
            <div className="card p-4 text-sm">
              <div className="font-medium text-slate-700 mb-1">📍 Delivery Address</div>
              <div className="text-slate-500 text-xs leading-relaxed">
                {[order.deliveryAddress.street, order.deliveryAddress.city, order.deliveryAddress.state, order.deliveryAddress.pincode].filter(Boolean).join(', ')}
              </div>
            </div>
          )}

          {order.customerNotes && (
            <div className="card p-4 text-sm">
              <div className="font-medium text-slate-700 mb-1">📝 Order Notes</div>
              <div className="text-slate-500 text-xs">{order.customerNotes}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
