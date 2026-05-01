import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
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

const ALL_STATUSES = ['', 'pending', 'approved', 'processing', 'shipped', 'delivered', 'cancelled', 'rejected'];

export default function AdminOrders() {
  const [searchParams] = useSearchParams();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [search, setSearch] = useState('');
  const [urgentOnly, setUrgentOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 15, sortOrder: 'desc' });
      if (status) params.set('status', status);
      if (search) params.set('search', search);
      if (urgentOnly) params.set('isUrgent', 'true');
      const res = await api.get(`/orders?${params}`);
      setOrders(res.data.orders || []);
      setPagination(res.data.pagination || {});
    } catch { setOrders([]); }
    setLoading(false);
  };

  useEffect(() => { fetchOrders(); }, [status, search, urgentOnly, page]);

  const fmt = n => `₹${(n || 0).toLocaleString('en-IN')}`;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold text-slate-900">Order Management</h1>
        <span className="text-sm text-slate-500 font-medium">{pagination.total || 0} total orders</span>
      </div>

      {/* Filters */}
      <div className="card p-4 space-y-3">
        <div className="flex gap-3">
          <input className="input flex-1" placeholder="🔍 Search by order number..."
            value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
          <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer px-3 py-2 border border-slate-200 rounded-lg hover:bg-slate-50">
            <input type="checkbox" checked={urgentOnly} onChange={e => { setUrgentOnly(e.target.checked); setPage(1); }} className="accent-red-500" />
            🚨 Urgent only
          </label>
        </div>
        <div className="flex gap-2 flex-wrap">
          {ALL_STATUSES.map(s => (
            <button key={s} onClick={() => { setStatus(s); setPage(1); }}
              className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors
                ${status === s ? 'bg-primary-700 text-white border-primary-700' : 'bg-white text-slate-600 border-slate-200 hover:border-primary-300'}`}>
              {s === '' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="table-th">Order #</th>
                <th className="table-th">Customer</th>
                <th className="table-th">Items</th>
                <th className="table-th">Amount</th>
                <th className="table-th">Payment</th>
                <th className="table-th">Status</th>
                <th className="table-th">Date</th>
                <th className="table-th">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="text-center py-12">
                  <div className="w-6 h-6 border-2 border-primary-200 border-t-primary-700 rounded-full animate-spin mx-auto" />
                </td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-12 text-slate-400">No orders found</td></tr>
              ) : orders.map(o => (
                <tr key={o._id} className="table-row">
                  <td className="table-td">
                    <div className="font-mono font-semibold text-primary-700 text-xs">{o.orderNumber}</div>
                    {o.isUrgent && <span className="text-red-500 text-xs font-medium">🚨 Urgent</span>}
                  </td>
                  <td className="table-td">
                    <div className="font-medium text-slate-800 text-sm">{o.customer?.businessName}</div>
                    <div className="text-xs text-slate-400 capitalize">{o.customer?.businessType?.replace('_', ' ')}</div>
                    <div className="text-xs text-slate-400">{o.customer?.phone}</div>
                  </td>
                  <td className="table-td text-center">{o.items?.length}</td>
                  <td className="table-td font-semibold">{fmt(o.totalAmount)}</td>
                  <td className="table-td">
                    <div className="text-xs capitalize">{o.paymentMethod?.replace('_', ' ')}</div>
                    <div className={`text-xs font-medium mt-0.5 ${o.paymentStatus === 'paid' ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {o.paymentStatus}
                    </div>
                  </td>
                  <td className="table-td">
                    <span className={`badge ${statusColor[o.status] || ''}`}>{o.status}</span>
                  </td>
                  <td className="table-td text-xs text-slate-400">
                    {new Date(o.createdAt).toLocaleDateString('en-IN')}
                  </td>
                  <td className="table-td">
                    <Link to={`/admin/orders/${o._id}`} className="btn-primary px-3 py-1.5 text-xs">Manage</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
