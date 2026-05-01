// OrdersPage.jsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';

const statusColor = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-blue-100 text-blue-700',
  processing: 'bg-purple-100 text-purple-700',
  shipped: 'bg-indigo-100 text-indigo-700',
  delivered: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-slate-100 text-slate-500',
  rejected: 'bg-red-100 text-red-700',
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10, sortOrder: 'desc' });
      if (status) params.set('status', status);
      const res = await api.get(`/orders?${params}`);
      setOrders(res.data.orders || []);
      setPagination(res.data.pagination || {});
    } catch { setOrders([]); }
    setLoading(false);
  };

  useEffect(() => { fetchOrders(); }, [status, page]);

  const fmt = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-display font-bold text-slate-900">My Orders</h1>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {['', 'pending', 'approved', 'processing', 'shipped', 'delivered', 'cancelled'].map(s => (
          <button key={s} onClick={() => { setStatus(s); setPage(1); }}
            className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors
              ${status === s ? 'bg-primary-700 text-white border-primary-700' : 'bg-white text-slate-600 border-slate-200 hover:border-primary-300'}`}>
            {s === '' ? 'All Orders' : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      <div className="card">
        {loading ? (
          <div className="flex items-center justify-center h-40">
            <div className="w-6 h-6 border-2 border-primary-200 border-t-primary-700 rounded-full animate-spin" />
          </div>
        ) : orders.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-4xl mb-3">📦</div>
            <p className="text-slate-500">No orders found</p>
            <Link to="/catalog" className="btn-primary mt-3 inline-flex">Start Shopping</Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="table-th">Order #</th>
                  <th className="table-th">Items</th>
                  <th className="table-th">Total</th>
                  <th className="table-th">Payment</th>
                  <th className="table-th">Status</th>
                  <th className="table-th">Date</th>
                  <th className="table-th" />
                </tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o._id} className="table-row">
                    <td className="table-td">
                      <div className="font-mono font-semibold text-primary-700">{o.orderNumber}</div>
                      {o.isUrgent && <span className="text-xs text-red-500 font-medium">🚨 Urgent</span>}
                    </td>
                    <td className="table-td">{o.items?.length || 0} item(s)</td>
                    <td className="table-td font-semibold">{fmt(o.totalAmount)}</td>
                    <td className="table-td capitalize text-xs">{o.paymentMethod?.replace('_', ' ')}</td>
                    <td className="table-td">
                      <span className={`badge ${statusColor[o.status] || 'bg-slate-100'}`}>
                        {o.status}
                      </span>
                    </td>
                    <td className="table-td text-slate-400 text-xs">{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                    <td className="table-td">
                      <Link to={`/orders/${o._id}`} className="btn-secondary px-3 py-1.5 text-xs">View</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button onClick={() => setPage(p => p - 1)} disabled={page === 1} className="btn-secondary text-xs disabled:opacity-40">← Prev</button>
          <span className="text-sm text-slate-600">Page {page} of {pagination.pages}</span>
          <button onClick={() => setPage(p => p + 1)} disabled={page >= pagination.pages} className="btn-secondary text-xs disabled:opacity-40">Next →</button>
        </div>
      )}
    </div>
  );
}
