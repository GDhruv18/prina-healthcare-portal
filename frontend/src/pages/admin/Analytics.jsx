import { useState, useEffect } from 'react';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import api from '../../utils/api';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);

const COLORS = ['#1d4ed8', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#0d9488', '#f97316', '#06b6d4'];

export default function AdminAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('30');

  useEffect(() => {
    setLoading(true);
    api.get(`/admin/analytics?period=${period}`)
      .then(r => setData(r.data.analytics))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [period]);

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="w-8 h-8 border-3 border-primary-200 border-t-primary-700 rounded-full animate-spin" />
    </div>
  );

  const { ordersPerDay = [], ordersByStatus = [], topProducts = [], revenueByType = [] } = data || {};

  // Orders per day chart
  const ordersChartData = {
    labels: ordersPerDay.map(d => {
      const date = new Date(d._id.year, d._id.month - 1, d._id.day);
      return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
    }),
    datasets: [
      {
        label: 'Orders',
        data: ordersPerDay.map(d => d.count),
        borderColor: '#1d4ed8',
        backgroundColor: 'rgba(29,78,216,0.08)',
        fill: true,
        tension: 0.4,
        pointRadius: 3,
        pointHoverRadius: 5,
      },
      {
        label: 'Revenue (₹00)',
        data: ordersPerDay.map(d => Math.round(d.revenue / 100)),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16,185,129,0.08)',
        fill: true,
        tension: 0.4,
        pointRadius: 3,
        yAxisID: 'y1',
      }
    ]
  };

  // Status donut
  const statusChartData = {
    labels: ordersByStatus.map(s => s._id),
    datasets: [{
      data: ordersByStatus.map(s => s.count),
      backgroundColor: COLORS,
      borderWidth: 0,
      hoverOffset: 4,
    }]
  };

  // Top products bar
  const topProductsData = {
    labels: topProducts.map(p => p.name?.split(' ').slice(0, 2).join(' ') || 'Unknown'),
    datasets: [{
      label: 'Units Ordered',
      data: topProducts.map(p => p.totalQuantity),
      backgroundColor: COLORS.map(c => c + 'cc'),
      borderRadius: 6,
    }]
  };

  // Revenue by business type
  const revenueTypeData = {
    labels: revenueByType.map(r => r._id?.replace('_', ' ') || 'Unknown'),
    datasets: [{
      label: 'Revenue (₹)',
      data: revenueByType.map(r => r.totalRevenue),
      backgroundColor: COLORS,
      borderWidth: 0,
    }]
  };

  const chartOptions = {
    responsive: true,
    plugins: { legend: { position: 'top', labels: { font: { size: 11 }, boxWidth: 12 } } },
    scales: { y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.04)' } } }
  };

  const totalRevenue = ordersPerDay.reduce((s, d) => s + d.revenue, 0);
  const totalOrdersInPeriod = ordersPerDay.reduce((s, d) => s + d.count, 0);
  const avgOrderValue = totalOrdersInPeriod > 0 ? totalRevenue / totalOrdersInPeriod : 0;

  const fmt = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold text-slate-900">Analytics</h1>
        <div className="flex gap-2">
          {[['7', '7 Days'], ['30', '30 Days'], ['90', '90 Days']].map(([v, l]) => (
            <button key={v} onClick={() => setPeriod(v)}
              className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors
                ${period === v ? 'bg-primary-700 text-white border-primary-700' : 'bg-white text-slate-600 border-slate-200'}`}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: `Orders (${period}d)`, value: totalOrdersInPeriod, icon: '📦', color: 'bg-blue-50' },
          { label: `Revenue (${period}d)`, value: fmt(totalRevenue), icon: '💰', color: 'bg-emerald-50', isText: true },
          { label: 'Avg Order Value', value: fmt(avgOrderValue), icon: '📊', color: 'bg-purple-50', isText: true },
          { label: 'Top Category', value: topProducts[0]?.name?.split(' ')[0] || '—', icon: '💊', color: 'bg-amber-50', isText: true },
        ].map(s => (
          <div key={s.label} className={`card p-4 ${s.color}`}>
            <div className="text-2xl mb-2">{s.icon}</div>
            <div className={`font-bold text-slate-900 ${s.isText ? 'text-lg leading-tight' : 'text-2xl'}`}>{s.value}</div>
            <div className="text-slate-500 text-xs mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Orders & Revenue over time */}
      <div className="card p-5">
        <h2 className="font-semibold text-slate-800 mb-4">Orders & Revenue Over Time</h2>
        {ordersPerDay.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-slate-400 text-sm">No data for this period</div>
        ) : (
          <Line data={ordersChartData} options={{
            ...chartOptions,
            scales: {
              y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.04)' }, title: { display: true, text: 'Orders' } },
              y1: { beginAtZero: true, position: 'right', grid: { display: false }, title: { display: true, text: 'Revenue (×100 ₹)' } }
            }
          }} height={80} />
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Orders by status */}
        <div className="card p-5">
          <h2 className="font-semibold text-slate-800 mb-4">Orders by Status</h2>
          {ordersByStatus.length === 0 ? (
            <div className="flex items-center justify-center h-40 text-slate-400 text-sm">No data</div>
          ) : (
            <div className="flex flex-col items-center">
              <Doughnut data={statusChartData} options={{
                responsive: true,
                plugins: { legend: { position: 'bottom', labels: { font: { size: 11 }, boxWidth: 12 } } },
                cutout: '65%',
              }} />
            </div>
          )}
        </div>

        {/* Revenue by business type */}
        <div className="card p-5">
          <h2 className="font-semibold text-slate-800 mb-4">Revenue by Business Type</h2>
          {revenueByType.length === 0 ? (
            <div className="flex items-center justify-center h-40 text-slate-400 text-sm">No data</div>
          ) : (
            <Bar data={revenueTypeData} options={{
              ...chartOptions,
              plugins: { legend: { display: false } },
              scales: { y: { beginAtZero: true, ticks: { callback: v => '₹' + (v / 1000).toFixed(0) + 'k' } } }
            }} />
          )}
        </div>

        {/* Top products */}
        <div className="card p-5 lg:col-span-2">
          <h2 className="font-semibold text-slate-800 mb-4">Top 10 Products by Volume</h2>
          {topProducts.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-slate-400 text-sm">No data</div>
          ) : (
            <Bar data={topProductsData} options={{
              ...chartOptions,
              plugins: { legend: { display: false } },
              scales: { y: { beginAtZero: true, title: { display: true, text: 'Units Ordered' } } }
            }} height={60} />
          )}
        </div>
      </div>

      {/* Top products table */}
      {topProducts.length > 0 && (
        <div className="card">
          <div className="p-4 border-b border-slate-100">
            <h2 className="font-semibold text-slate-800">Top Products — Detailed</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="table-th">#</th>
                  <th className="table-th">Product</th>
                  <th className="table-th text-right">Units Ordered</th>
                  <th className="table-th text-right">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {topProducts.map((p, i) => (
                  <tr key={p._id} className="table-row">
                    <td className="table-td font-bold text-slate-400">{i + 1}</td>
                    <td className="table-td font-medium">{p.name || 'Unknown Product'}</td>
                    <td className="table-td text-right font-semibold">{p.totalQuantity?.toLocaleString()}</td>
                    <td className="table-td text-right font-semibold text-emerald-700">{fmt(p.totalRevenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
