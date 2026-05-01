import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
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

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, pending: 0, delivered: 0, spent: 0 });

  useEffect(() => {
    api.get('/orders?limit=5&sortOrder=desc').then(res => {
      const o = res.data.orders || [];
      setOrders(o);
      setStats({
        total: res.data.pagination?.total || 0,
        pending: o.filter(x => x.status === 'pending').length,
        delivered: o.filter(x => x.status === 'delivered').length,
        spent: user?.totalSpent || 0
      });
    }).catch(() => {}).finally(() => setLoading(false));
  }, [user]);

  const fmt = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900">
            Welcome back, {user?.name?.split(' ')[0]}! 👋
          </h1>
          <p className="text-slate-500 text-sm mt-1">{user?.businessName} · {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        <Link to="/catalog" className="btn-primary hidden sm:flex">Browse Medicines →</Link>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Orders', value: stats.total, icon: '📦', color: 'bg-blue-50', iconBg: 'bg-blue-100' },
          { label: 'Pending Orders', value: stats.pending, icon: '⏳', color: 'bg-amber-50', iconBg: 'bg-amber-100' },
          { label: 'Delivered', value: stats.delivered, icon: '✅', color: 'bg-emerald-50', iconBg: 'bg-emerald-100' },
          { label: 'Total Spent', value: fmt(user?.totalSpent || 0), icon: '💰', color: 'bg-purple-50', iconBg: 'bg-purple-100', isText: true },
        ].map(s => (
          <div key={s.label} className={`card p-4 ${s.color}`}>
            <div className={`w-10 h-10 ${s.iconBg} rounded-xl flex items-center justify-center text-lg mb-3`}>{s.icon}</div>
            <div className={`font-bold text-slate-900 ${s.isText ? 'text-lg' : 'text-2xl'}`}>{s.value}</div>
            <div className="text-slate-500 text-xs mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="card p-5">
        <h2 className="font-semibold text-slate-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { to: '/catalog', label: 'Browse Catalog', icon: '💊', desc: 'Find medicines' },
            { to: '/cart', label: 'View Cart', icon: '🛒', desc: 'Review your cart' },
            { to: '/orders', label: 'My Orders', icon: '📋', desc: 'Track orders' },
            { to: '/profile', label: 'My Profile', icon: '👤', desc: 'Account details' },
          ].map(a => (
            <Link key={a.to} to={a.to}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border border-slate-100 hover:border-primary-200 hover:bg-primary-50 transition-colors text-center group">
              <span className="text-2xl">{a.icon}</span>
              <div>
                <div className="text-sm font-medium text-slate-700 group-hover:text-primary-700">{a.label}</div>
                <div className="text-xs text-slate-400">{a.desc}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="card">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-semibold text-slate-800">Recent Orders</h2>
          <Link to="/orders" className="text-primary-600 text-sm font-medium hover:underline">View all</Link>
        </div>
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="w-6 h-6 border-2 border-primary-200 border-t-primary-700 rounded-full animate-spin" />
          </div>
        ) : orders.length === 0 ? (
          <div className="p-10 text-center">
            <div className="text-4xl mb-3">📦</div>
            <p className="text-slate-500 text-sm">No orders yet. Start by browsing our medicine catalog.</p>
            <Link to="/catalog" className="btn-primary mt-4 inline-flex">Browse Medicines</Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="table-th">Order #</th>
                  <th className="table-th">Items</th>
                  <th className="table-th">Amount</th>
                  <th className="table-th">Status</th>
                  <th className="table-th">Date</th>
                  <th className="table-th" />
                </tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o._id} className="table-row">
                    <td className="table-td font-mono font-medium text-primary-700">{o.orderNumber}</td>
                    <td className="table-td">{o.items?.length || 0} item(s)</td>
                    <td className="table-td font-semibold">{fmt(o.totalAmount)}</td>
                    <td className="table-td">
                      <span className={`badge ${statusColor[o.status] || 'bg-slate-100 text-slate-600'}`}>
                        {o.status}
                      </span>
                    </td>
                    <td className="table-td text-slate-400">{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                    <td className="table-td">
                      <Link to={`/orders/${o._id}`} className="text-primary-600 text-xs hover:underline font-medium">View →</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
