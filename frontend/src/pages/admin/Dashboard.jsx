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

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard').then(r => setData(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const fmt = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="w-8 h-8 border-3 border-primary-200 border-t-primary-700 rounded-full animate-spin" />
    </div>
  );

  const { stats, recentOrders = [], urgentOrders = [] } = data || {};

  const statCards = [
    { label: 'Total Orders', value: stats?.orders?.total, sub: `${stats?.orders?.today} today`, icon: '📦', color: 'bg-blue-600', light: 'bg-blue-50' },
    { label: 'Pending Orders', value: stats?.orders?.pending, sub: 'Need attention', icon: '⏳', color: 'bg-amber-500', light: 'bg-amber-50', alert: stats?.orders?.pending > 0 },
    { label: 'Total Revenue', value: fmt(stats?.revenue?.total), sub: `${fmt(stats?.revenue?.thisMonth)} this month`, icon: '💰', color: 'bg-emerald-600', light: 'bg-emerald-50', isText: true },
    { label: 'Customers', value: stats?.customers?.total, sub: `${stats?.customers?.pendingApproval} pending`, icon: '👥', color: 'bg-purple-600', light: 'bg-purple-50' },
    { label: 'Products', value: stats?.products?.total, sub: `${stats?.products?.lowStock} low stock`, icon: '💊', color: 'bg-teal-600', light: 'bg-teal-50' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900">Admin Dashboard</h1>
        <p className="text-slate-400 text-sm mt-1">{new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>

      {/* Urgent orders alert */}
      {urgentOrders.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
          <span className="text-red-500 text-xl flex-shrink-0">🚨</span>
          <div>
            <div className="font-semibold text-red-800">{urgentOrders.length} Urgent Order(s) Need Attention</div>
            <div className="text-sm text-red-600 mt-1">
              {urgentOrders.slice(0, 2).map(o => (
                <Link key={o._id} to={`/admin/orders/${o._id}`} className="underline mr-3">{o.orderNumber} ({o.customer?.businessName})</Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map(s => (
          <div key={s.label} className={`card p-4 ${s.light} ${s.alert ? 'ring-2 ring-amber-300' : ''}`}>
            <div className={`w-9 h-9 ${s.color} rounded-xl flex items-center justify-center text-lg mb-3`}>{s.icon}</div>
            <div className={`font-bold text-slate-900 ${s.isText ? 'text-lg leading-tight' : 'text-2xl'}`}>{s.value}</div>
            <div className="text-slate-600 text-xs font-medium mt-0.5">{s.label}</div>
            <div className="text-slate-400 text-xs mt-0.5">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { to: '/admin/orders?status=pending', label: 'Review Pending Orders', icon: '📋', color: 'border-amber-200 hover:border-amber-400 hover:bg-amber-50' },
          { to: '/admin/customers?status=pending', label: 'Approve Customers', icon: '✅', color: 'border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50' },
          { to: '/admin/products', label: 'Manage Products', icon: '💊', color: 'border-blue-200 hover:border-blue-400 hover:bg-blue-50' },
          { to: '/admin/analytics', label: 'View Analytics', icon: '📈', color: 'border-purple-200 hover:border-purple-400 hover:bg-purple-50' },
        ].map(a => (
          <Link key={a.to} to={a.to}
            className={`card p-4 flex flex-col items-center gap-2 text-center border transition-all ${a.color} group`}>
            <span className="text-2xl">{a.icon}</span>
            <span className="text-xs font-medium text-slate-700 group-hover:text-slate-900">{a.label}</span>
          </Link>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="card">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-semibold text-slate-800">Recent Orders</h2>
          <Link to="/admin/orders" className="text-primary-600 text-sm hover:underline">View all →</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="table-th">Order #</th>
                <th className="table-th">Customer</th>
                <th className="table-th">Items</th>
                <th className="table-th">Amount</th>
                <th className="table-th">Status</th>
                <th className="table-th">Date</th>
                <th className="table-th" />
              </tr>
            </thead>
            <tbody>
              {recentOrders.map(o => (
                <tr key={o._id} className="table-row">
                  <td className="table-td">
                    <div className="font-mono font-semibold text-primary-700 text-xs">{o.orderNumber}</div>
                    {o.isUrgent && <span className="text-red-500 text-xs">🚨 Urgent</span>}
                  </td>
                  <td className="table-td">
                    <div className="font-medium text-slate-800 text-xs">{o.customer?.businessName}</div>
                    <div className="text-slate-400 text-xs capitalize">{o.customer?.businessType?.replace('_', ' ')}</div>
                  </td>
                  <td className="table-td text-xs">{o.items?.length} item(s)</td>
                  <td className="table-td font-semibold text-xs">
                    ₹{(o.totalAmount || 0).toLocaleString('en-IN')}
                  </td>
                  <td className="table-td">
                    <span className={`badge ${statusColor[o.status] || 'bg-slate-100'}`}>{o.status}</span>
                  </td>
                  <td className="table-td text-slate-400 text-xs">{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                  <td className="table-td">
                    <Link to={`/admin/orders/${o._id}`} className="text-primary-600 text-xs hover:underline">Manage →</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
