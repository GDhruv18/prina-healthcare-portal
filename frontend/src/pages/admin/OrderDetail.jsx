import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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

const NEXT_ACTIONS = {
  pending:    [{ status: 'approved', label: '✅ Approve', cls: 'btn-success' }, { status: 'rejected', label: '❌ Reject', cls: 'btn-danger' }],
  approved:   [{ status: 'processing', label: '🔄 Start Processing', cls: 'btn-primary' }, { status: 'cancelled', label: '❌ Cancel', cls: 'btn-danger' }],
  processing: [{ status: 'shipped', label: '🚚 Mark Shipped', cls: 'btn-primary' }],
  shipped:    [{ status: 'delivered', label: '✅ Mark Delivered', cls: 'btn-success' }],
};

export default function AdminOrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [statusForm, setStatusForm] = useState({ note: '', trackingNumber: '', courierPartner: '', estimatedDelivery: '', rejectionReason: '', adminNotes: '' });
  const [showStatusForm, setShowStatusForm] = useState(false);
  const [pendingStatus, setPendingStatus] = useState(null);

  const fetchOrder = () => {
    api.get(`/orders/${id}`)
      .then(r => setOrder(r.data.order))
      .catch(() => navigate('/admin/orders'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrder(); }, [id]);

  const initiateAction = (status) => {
    setPendingStatus(status);
    setShowStatusForm(true);
  };

  const confirmAction = async () => {
    setUpdating(true);
    try {
      await api.patch(`/orders/${id}/status`, { status: pendingStatus, ...statusForm });
      toast.success(`Order ${pendingStatus} successfully`);
      setShowStatusForm(false);
      setStatusForm({ note: '', trackingNumber: '', courierPartner: '', estimatedDelivery: '', rejectionReason: '', adminNotes: '' });
      fetchOrder();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Update failed');
    } finally { setUpdating(false); }
  };

  const downloadInvoice = () => window.open(`/api/invoices/${id}`, '_blank');

  const fmt = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n || 0);

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-8 h-8 border-3 border-primary-200 border-t-primary-700 rounded-full animate-spin" />
    </div>
  );
  if (!order) return null;

  const actions = NEXT_ACTIONS[order.status] || [];

  return (
    <div className="space-y-5">
      {/* Status action form modal */}
      {showStatusForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="font-bold text-slate-900 text-lg">
              Confirm: <span className="capitalize text-primary-700">{pendingStatus}</span> Order
            </h3>

            {['rejected', 'cancelled'].includes(pendingStatus) && (
              <div>
                <label className="label">Reason (required)</label>
                <textarea className="input resize-none" rows={2} value={statusForm.rejectionReason}
                  onChange={e => setStatusForm(p => ({ ...p, rejectionReason: e.target.value }))}
                  placeholder="Reason for rejection/cancellation..." />
              </div>
            )}

            {pendingStatus === 'shipped' && (
              <>
                <div>
                  <label className="label">Tracking Number</label>
                  <input className="input" value={statusForm.trackingNumber}
                    onChange={e => setStatusForm(p => ({ ...p, trackingNumber: e.target.value }))} placeholder="ABC123456IN" />
                </div>
                <div>
                  <label className="label">Courier Partner</label>
                  <input className="input" value={statusForm.courierPartner}
                    onChange={e => setStatusForm(p => ({ ...p, courierPartner: e.target.value }))} placeholder="BlueDart, FedEx..." />
                </div>
                <div>
                  <label className="label">Estimated Delivery</label>
                  <input type="date" className="input" value={statusForm.estimatedDelivery}
                    onChange={e => setStatusForm(p => ({ ...p, estimatedDelivery: e.target.value }))} />
                </div>
              </>
            )}

            <div>
              <label className="label">Internal Note (optional)</label>
              <textarea className="input resize-none" rows={2} value={statusForm.note}
                onChange={e => setStatusForm(p => ({ ...p, note: e.target.value }))}
                placeholder="Add a note for this status change..." />
            </div>

            <div className="flex gap-3">
              <button onClick={() => setShowStatusForm(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
              <button onClick={confirmAction} disabled={updating} className="btn-primary flex-1 justify-center">
                {updating ? 'Updating...' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <button onClick={() => navigate('/admin/orders')} className="text-sm text-slate-400 hover:text-slate-600 mb-2 flex items-center gap-1">← Back to orders</button>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-display font-bold text-slate-900">{order.orderNumber}</h1>
            <span className={`badge border text-sm px-3 py-1 ${statusColor[order.status] || ''}`}>{order.status}</span>
            {order.isUrgent && <span className="badge bg-red-100 text-red-700 border border-red-200 text-sm px-3 py-1">🚨 Urgent</span>}
          </div>
          <p className="text-slate-400 text-sm mt-1">{new Date(order.createdAt).toLocaleString('en-IN')}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {['approved', 'processing', 'shipped', 'delivered'].includes(order.status) && (
            <button onClick={downloadInvoice} className="btn-secondary">📄 Invoice PDF</button>
          )}
          {actions.map(a => (
            <button key={a.status} onClick={() => initiateAction(a.status)} className={a.cls}>{a.label}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left: Items + History */}
        <div className="lg:col-span-2 space-y-4">
          {/* Order Items */}
          <div className="card">
            <div className="p-4 border-b border-slate-100">
              <h2 className="font-semibold text-slate-800">Order Items ({order.items?.length})</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="table-th">Medicine</th>
                    <th className="table-th text-center">Qty</th>
                    <th className="table-th text-right">Unit Price</th>
                    <th className="table-th text-right">GST</th>
                    <th className="table-th text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items?.map((item, i) => (
                    <tr key={i} className="table-row">
                      <td className="table-td">
                        <div className="font-medium text-slate-900 text-sm">{item.productSnapshot?.name}</div>
                        <div className="text-xs text-slate-400">{item.productSnapshot?.composition}</div>
                        <div className="text-xs text-slate-400">{item.productSnapshot?.manufacturer}</div>
                        {item.productSnapshot?.hsnCode && <div className="text-xs text-slate-300">HSN: {item.productSnapshot.hsnCode}</div>}
                      </td>
                      <td className="table-td text-center font-semibold">{item.quantity}</td>
                      <td className="table-td text-right">{fmt(item.unitPrice)}</td>
                      <td className="table-td text-right text-slate-400 text-xs">{item.gstRate}%</td>
                      <td className="table-td text-right font-bold">{fmt(item.totalPrice)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-slate-50 border-t border-slate-200">
                  <tr>
                    <td colSpan={3} className="table-td text-right text-slate-600 font-medium">Subtotal</td>
                    <td colSpan={2} className="table-td text-right font-semibold">{fmt(order.subtotal)}</td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="table-td text-right text-slate-600 font-medium">GST Total</td>
                    <td colSpan={2} className="table-td text-right font-semibold">{fmt(order.gstTotal)}</td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="table-td text-right text-primary-900 font-bold text-base">Grand Total</td>
                    <td colSpan={2} className="table-td text-right font-bold text-primary-900 text-base">{fmt(order.totalAmount)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Status History */}
          <div className="card p-5">
            <h2 className="font-semibold text-slate-800 mb-4">Status History</h2>
            <div className="space-y-3">
              {[...(order.statusHistory || [])].reverse().map((h, i) => (
                <div key={i} className="flex gap-3">
                  <div className="w-2 h-2 rounded-full bg-primary-400 mt-2 flex-shrink-0" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`badge text-xs ${statusColor[h.status] || 'bg-slate-100 text-slate-600'}`}>{h.status}</span>
                      <span className="text-xs text-slate-400">{new Date(h.timestamp).toLocaleString('en-IN')}</span>
                    </div>
                    {h.note && <div className="text-xs text-slate-500 mt-0.5">{h.note}</div>}
                    {h.updatedBy && <div className="text-xs text-slate-400">by {h.updatedBy?.name || 'System'}</div>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Admin notes */}
          {order.adminNotes && (
            <div className="card p-4">
              <h3 className="font-medium text-slate-700 mb-1 text-sm">📝 Admin Notes</h3>
              <p className="text-slate-600 text-sm">{order.adminNotes}</p>
            </div>
          )}
        </div>

        {/* Right: Customer info + delivery */}
        <div className="space-y-4">
          {/* Customer */}
          <div className="card p-5">
            <h2 className="font-semibold text-slate-800 mb-3">Customer Details</h2>
            <div className="space-y-2 text-sm">
              {[
                ['Business', order.customer?.businessName],
                ['Type', order.customer?.businessType?.replace('_', ' ')],
                ['Contact', order.customer?.name],
                ['Email', order.customer?.email],
                ['Phone', order.customer?.phone],
                ['GSTIN', order.customer?.gstin],
                ['License', order.customer?.licenseNumber],
              ].filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="flex gap-2">
                  <span className="text-slate-400 w-20 flex-shrink-0">{k}:</span>
                  <span className="text-slate-700 font-medium capitalize">{v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Payment */}
          <div className="card p-5">
            <h2 className="font-semibold text-slate-800 mb-3">Payment & Delivery</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Method</span>
                <span className="font-medium capitalize">{order.paymentMethod?.replace('_', ' ')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status</span>
                <span className={`font-medium ${order.paymentStatus === 'paid' ? 'text-emerald-600' : 'text-amber-600'}`}>{order.paymentStatus}</span>
              </div>
              {order.trackingNumber && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Tracking</span>
                  <span className="font-mono text-xs font-medium text-primary-700">{order.trackingNumber}</span>
                </div>
              )}
              {order.courierPartner && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Courier</span>
                  <span className="font-medium">{order.courierPartner}</span>
                </div>
              )}
              {order.estimatedDelivery && (
                <div className="flex justify-between">
                  <span className="text-slate-500">ETA</span>
                  <span className="font-medium">{new Date(order.estimatedDelivery).toLocaleDateString('en-IN')}</span>
                </div>
              )}
            </div>

            {order.deliveryAddress?.city && (
              <div className="mt-4 pt-3 border-t border-slate-100">
                <div className="text-slate-500 text-xs mb-1">📍 Delivery Address</div>
                <div className="text-slate-700 text-sm leading-relaxed">
                  {[order.deliveryAddress.street, order.deliveryAddress.city, order.deliveryAddress.state, order.deliveryAddress.pincode].filter(Boolean).join(', ')}
                </div>
              </div>
            )}
          </div>

          {/* Notes */}
          {(order.customerNotes || order.rejectionReason) && (
            <div className="card p-4 space-y-2">
              {order.customerNotes && (
                <div>
                  <div className="text-xs font-medium text-slate-500 mb-0.5">Customer Note</div>
                  <div className="text-sm text-slate-700">{order.customerNotes}</div>
                </div>
              )}
              {order.rejectionReason && (
                <div>
                  <div className="text-xs font-medium text-red-500 mb-0.5">Rejection Reason</div>
                  <div className="text-sm text-red-700">{order.rejectionReason}</div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
