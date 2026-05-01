import { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const statusColor = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-700',
  suspended: 'bg-slate-100 text-slate-600',
};

const BUSINESS_TYPE_LABELS = { hospital: '🏥 Hospital', clinic: '🩺 Clinic', doctor: '👨‍⚕️ Doctor', medical_store: '💊 Medical Store', other: '🏢 Other' };

function CustomerDetailModal({ customer, onClose, onUpdate }) {
  const [action, setAction] = useState('');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState(customer.notes || '');
  const [saving, setSaving] = useState(false);

  const updateStatus = async (status) => {
    if (['rejected', 'suspended'].includes(status) && !reason) {
      return toast.error('Please provide a reason');
    }
    setSaving(true);
    try {
      await api.patch(`/customers/${customer._id}/status`, { status, rejectionReason: reason, notes });
      toast.success(`Customer ${status}`);
      onUpdate();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    } finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white">
          <h2 className="font-bold text-slate-900">Customer Details</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl font-bold">×</button>
        </div>

        <div className="p-5 space-y-4">
          {/* Status badge */}
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xl font-bold text-slate-900">{customer.businessName}</div>
              <div className="text-slate-500 text-sm">{BUSINESS_TYPE_LABELS[customer.businessType] || customer.businessType}</div>
            </div>
            <span className={`badge text-sm px-3 py-1 ${statusColor[customer.status] || ''}`}>{customer.status}</span>
          </div>

          {/* Details */}
          <div className="grid grid-cols-2 gap-3 text-sm">
            {[
              ['Contact Person', customer.name],
              ['Email', customer.email],
              ['Phone', customer.phone],
              ['GSTIN', customer.gstin || 'Not provided'],
              ['Drug License', customer.licenseNumber || 'Not provided'],
              ['Registered', new Date(customer.createdAt).toLocaleDateString('en-IN')],
              ['Total Orders', customer.totalOrders],
              ['Total Spent', `₹${(customer.totalSpent || 0).toLocaleString('en-IN')}`],
            ].map(([k, v]) => (
              <div key={k} className="bg-slate-50 rounded-lg p-3">
                <div className="text-xs text-slate-400">{k}</div>
                <div className="font-medium text-slate-700 mt-0.5 break-all">{v || '—'}</div>
              </div>
            ))}
          </div>

          {/* Address */}
          {customer.address?.city && (
            <div className="bg-slate-50 rounded-lg p-3 text-sm">
              <div className="text-xs text-slate-400 mb-1">📍 Address</div>
              <div className="text-slate-700">
                {[customer.address.street, customer.address.city, customer.address.state, customer.address.pincode].filter(Boolean).join(', ')}
              </div>
            </div>
          )}

          {/* Admin notes */}
          <div>
            <label className="label">Admin Notes</label>
            <textarea className="input resize-none" rows={2} value={notes}
              onChange={e => setNotes(e.target.value)} placeholder="Internal notes about this customer..." />
          </div>

          {/* Reason field (shown for reject/suspend) */}
          {(action === 'rejected' || action === 'suspended') && (
            <div>
              <label className="label">Reason *</label>
              <textarea className="input resize-none" rows={2} value={reason} onChange={e => setReason(e.target.value)}
                placeholder={`Reason for ${action}...`} />
            </div>
          )}

          {/* Action buttons */}
          <div className="border-t border-slate-100 pt-4 space-y-2">
            {customer.status !== 'approved' && (
              <button onClick={() => updateStatus('approved')} disabled={saving} className="btn-success w-full justify-center">
                ✅ Approve Customer
              </button>
            )}
            {customer.status === 'pending' && (
              <button onClick={() => { setAction('rejected'); if (action === 'rejected') updateStatus('rejected'); }}
                disabled={saving} className="btn-danger w-full justify-center">
                {action === 'rejected' ? '⚠ Confirm Rejection' : '❌ Reject Registration'}
              </button>
            )}
            {customer.status === 'approved' && (
              <button onClick={() => { setAction('suspended'); if (action === 'suspended') updateStatus('suspended'); }}
                disabled={saving} className="w-full justify-center inline-flex items-center gap-2 px-4 py-2 bg-amber-500 text-white text-sm font-medium rounded-lg hover:bg-amber-600 transition-colors">
                {action === 'suspended' ? '⚠ Confirm Suspension' : '🔒 Suspend Account'}
              </button>
            )}
            {customer.status === 'suspended' && (
              <button onClick={() => updateStatus('approved')} disabled={saving} className="btn-success w-full justify-center">
                🔓 Reactivate Account
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [selected, setSelected] = useState(null);
  const [counts, setCounts] = useState({});

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 15 });
      if (status) params.set('status', status);
      if (search) params.set('search', search);
      if (businessType) params.set('businessType', businessType);
      const res = await api.get(`/customers?${params}`);
      setCustomers(res.data.customers || []);
      setPagination(res.data.pagination || {});
    } catch { setCustomers([]); }
    setLoading(false);
  };

  useEffect(() => { fetchCustomers(); }, [status, search, businessType, page]);

  // Get counts per status
  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const statuses = ['pending', 'approved', 'rejected', 'suspended'];
        const results = await Promise.all(statuses.map(s =>
          api.get(`/customers?status=${s}&limit=1`).then(r => [s, r.data.pagination?.total || 0])
        ));
        setCounts(Object.fromEntries(results));
      } catch {}
    };
    fetchCounts();
  }, []);

  return (
    <div className="space-y-4">
      {selected && (
        <CustomerDetailModal
          customer={selected}
          onClose={() => setSelected(null)}
          onUpdate={fetchCustomers}
        />
      )}

      <h1 className="text-2xl font-display font-bold text-slate-900">Customer Management</h1>

      {/* Status tabs with counts */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { s: 'pending', label: 'Pending Approval', icon: '⏳', color: 'border-amber-300 bg-amber-50', text: 'text-amber-700' },
          { s: 'approved', label: 'Approved', icon: '✅', color: 'border-emerald-300 bg-emerald-50', text: 'text-emerald-700' },
          { s: 'rejected', label: 'Rejected', icon: '❌', color: 'border-red-300 bg-red-50', text: 'text-red-700' },
          { s: 'suspended', label: 'Suspended', icon: '🔒', color: 'border-slate-300 bg-slate-50', text: 'text-slate-700' },
        ].map(({ s, label, icon, color, text }) => (
          <button key={s} onClick={() => { setStatus(s === status ? '' : s); setPage(1); }}
            className={`card p-3 text-left border-2 transition-all ${status === s ? color : 'border-transparent'}`}>
            <div className="text-xl mb-1">{icon}</div>
            <div className={`text-xl font-bold ${text}`}>{counts[s] || 0}</div>
            <div className="text-xs text-slate-500">{label}</div>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="card p-4 flex gap-3 flex-wrap">
        <input className="input flex-1 min-w-48" placeholder="🔍 Search by name, email, business..."
          value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        <select className="input w-44" value={businessType} onChange={e => { setBusinessType(e.target.value); setPage(1); }}>
          <option value="">All Types</option>
          <option value="hospital">Hospital</option>
          <option value="clinic">Clinic</option>
          <option value="doctor">Doctor</option>
          <option value="medical_store">Medical Store</option>
          <option value="other">Other</option>
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="table-th">Business</th>
                <th className="table-th">Type</th>
                <th className="table-th">Contact</th>
                <th className="table-th">GSTIN / License</th>
                <th className="table-th">Orders</th>
                <th className="table-th">Status</th>
                <th className="table-th">Joined</th>
                <th className="table-th">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="text-center py-12">
                  <div className="w-6 h-6 border-2 border-primary-200 border-t-primary-700 rounded-full animate-spin mx-auto" />
                </td></tr>
              ) : customers.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-12 text-slate-400">No customers found</td></tr>
              ) : customers.map(c => (
                <tr key={c._id} className="table-row">
                  <td className="table-td">
                    <div className="font-semibold text-slate-900 text-sm">{c.businessName}</div>
                    <div className="text-xs text-slate-400">{c.name}</div>
                  </td>
                  <td className="table-td text-xs">{BUSINESS_TYPE_LABELS[c.businessType] || c.businessType}</td>
                  <td className="table-td">
                    <div className="text-xs text-slate-600">{c.email}</div>
                    <div className="text-xs text-slate-400">{c.phone}</div>
                  </td>
                  <td className="table-td">
                    <div className="text-xs font-mono text-slate-600">{c.gstin || '—'}</div>
                    <div className="text-xs text-slate-400">{c.licenseNumber || '—'}</div>
                  </td>
                  <td className="table-td text-center">
                    <div className="font-semibold text-slate-800">{c.totalOrders || 0}</div>
                    <div className="text-xs text-slate-400">₹{(c.totalSpent || 0).toLocaleString('en-IN')}</div>
                  </td>
                  <td className="table-td">
                    <span className={`badge ${statusColor[c.status] || 'bg-slate-100'}`}>{c.status}</span>
                  </td>
                  <td className="table-td text-xs text-slate-400">{new Date(c.createdAt).toLocaleDateString('en-IN')}</td>
                  <td className="table-td">
                    <button onClick={() => setSelected(c)} className="btn-secondary px-3 py-1.5 text-xs">Manage</button>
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
