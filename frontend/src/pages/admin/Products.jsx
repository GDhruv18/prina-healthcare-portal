import { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const CATEGORIES = ['Antibiotics','Analgesics','Antidiabetics','Antihypertensives','Antihistamines','Antacids','Vitamins & Supplements','Cardiovascular','Dermatology','Respiratory','Gastrointestinal','Hormones','Oncology','Neurology','Ophthalmology','Orthopedics','Pediatrics','Psychiatry','Surgical','Other'];
const FORMS = ['Tablet','Capsule','Syrup','Injection','Cream','Ointment','Drops','Inhaler','Powder','Solution','Gel','Patch','Other'];
const GST_RATES = [0, 5, 12, 18];

const emptyForm = { name: '', composition: '', manufacturer: '', category: 'Antibiotics', form: 'Tablet', strength: '', packSize: '', mrp: '', price: '', gstRate: 12, stock: '', lowStockThreshold: 50, unit: 'strips', minOrderQty: 1, hsnCode: '', description: '', prescriptionRequired: false, isActive: true, isFeatured: false };

function ProductModal({ product, onClose, onSave }) {
  const [form, setForm] = useState(product ? { ...product } : { ...emptyForm });
  const [saving, setSaving] = useState(false);

  const handle = e => {
    const { name, value, type, checked } = e.target;
    setForm(p => ({ ...p, [name]: type === 'checkbox' ? checked : (type === 'number' ? Number(value) : value) }));
  };

  const submit = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      if (product?._id) {
        await api.put(`/products/${product._id}`, form);
        toast.success('Product updated');
      } else {
        await api.post('/products', form);
        toast.success('Product created');
      }
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    } finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white">
          <h2 className="font-bold text-slate-900">{product ? 'Edit Product' : 'Add New Medicine'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl">×</button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="label">Medicine Name *</label>
              <input name="name" required className="input" value={form.name} onChange={handle} placeholder="Amoxicillin 500mg" />
            </div>
            <div className="col-span-2">
              <label className="label">Composition / Generic Name *</label>
              <input name="composition" required className="input" value={form.composition} onChange={handle} placeholder="Amoxicillin Trihydrate" />
            </div>
            <div>
              <label className="label">Manufacturer *</label>
              <input name="manufacturer" required className="input" value={form.manufacturer} onChange={handle} />
            </div>
            <div>
              <label className="label">Category *</label>
              <select name="category" className="input" value={form.category} onChange={handle}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Dosage Form</label>
              <select name="form" className="input" value={form.form} onChange={handle}>
                {FORMS.map(f => <option key={f}>{f}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Strength</label>
              <input name="strength" className="input" value={form.strength} onChange={handle} placeholder="500mg" />
            </div>
            <div>
              <label className="label">Pack Size *</label>
              <input name="packSize" required className="input" value={form.packSize} onChange={handle} placeholder="10 tablets/strip" />
            </div>
            <div>
              <label className="label">Unit</label>
              <input name="unit" className="input" value={form.unit} onChange={handle} placeholder="strips" />
            </div>
            <div>
              <label className="label">MRP (₹) *</label>
              <input name="mrp" type="number" step="0.01" required className="input" value={form.mrp} onChange={handle} />
            </div>
            <div>
              <label className="label">Selling Price (₹) *</label>
              <input name="price" type="number" step="0.01" required className="input" value={form.price} onChange={handle} />
            </div>
            <div>
              <label className="label">GST Rate (%)</label>
              <select name="gstRate" className="input" value={form.gstRate} onChange={handle}>
                {GST_RATES.map(r => <option key={r} value={r}>{r}%</option>)}
              </select>
            </div>
            <div>
              <label className="label">Current Stock *</label>
              <input name="stock" type="number" required className="input" value={form.stock} onChange={handle} />
            </div>
            <div>
              <label className="label">Low Stock Alert At</label>
              <input name="lowStockThreshold" type="number" className="input" value={form.lowStockThreshold} onChange={handle} />
            </div>
            <div>
              <label className="label">Min Order Qty</label>
              <input name="minOrderQty" type="number" className="input" value={form.minOrderQty} onChange={handle} />
            </div>
            <div>
              <label className="label">HSN Code</label>
              <input name="hsnCode" className="input" value={form.hsnCode} onChange={handle} placeholder="30041011" />
            </div>
          </div>

          <div>
            <label className="label">Description</label>
            <textarea name="description" className="input resize-none" rows={2} value={form.description} onChange={handle} />
          </div>

          <div className="flex gap-4">
            {[
              { name: 'prescriptionRequired', label: '🔖 Prescription Required' },
              { name: 'isActive', label: '✅ Active' },
              { name: 'isFeatured', label: '⭐ Featured' },
            ].map(cb => (
              <label key={cb.name} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input type="checkbox" name={cb.name} checked={form[cb.name]} onChange={handle} className="w-4 h-4 accent-primary-700" />
                {cb.label}
              </label>
            ))}
          </div>

          <div className="flex gap-3 pt-2 border-t border-slate-100">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
              {saving ? 'Saving...' : product ? 'Save Changes' : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'add' | product object
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [lowStock, setLowStock] = useState([]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 15 });
      if (search) params.set('search', search);
      if (category) params.set('category', category);
      const res = await api.get(`/products?${params}`);
      setProducts(res.data.products || []);
      setPagination(res.data.pagination || {});
    } catch { setProducts([]); }
    setLoading(false);
  };

  useEffect(() => {
    api.get('/products/low-stock').then(r => setLowStock(r.data.products || [])).catch(() => {});
  }, []);

  useEffect(() => { fetchProducts(); }, [search, category, page]);

  const deleteProduct = async (id, name) => {
    if (!window.confirm(`Deactivate "${name}"?`)) return;
    await api.delete(`/products/${id}`);
    toast.success('Product deactivated');
    fetchProducts();
  };

  return (
    <div className="space-y-4">
      {modal && (
        <ProductModal
          product={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
          onSave={() => { setModal(null); fetchProducts(); }}
        />
      )}

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold text-slate-900">Product Management</h1>
        <button onClick={() => setModal('add')} className="btn-primary">+ Add Medicine</button>
      </div>

      {/* Low stock alert */}
      {lowStock.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm">
          <span className="font-semibold text-amber-800">⚠ {lowStock.length} product(s) low/out of stock: </span>
          <span className="text-amber-700">{lowStock.slice(0, 3).map(p => `${p.name} (${p.stock})`).join(', ')}{lowStock.length > 3 ? '...' : ''}</span>
        </div>
      )}

      {/* Filters */}
      <div className="card p-4 flex gap-3 flex-wrap">
        <input className="input flex-1 min-w-48" placeholder="🔍 Search medicines..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        <select className="input w-44" value={category} onChange={e => { setCategory(e.target.value); setPage(1); }}>
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="table-th">Medicine</th>
                <th className="table-th">Category</th>
                <th className="table-th">Price</th>
                <th className="table-th">Stock</th>
                <th className="table-th">Status</th>
                <th className="table-th">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-12 text-slate-400">Loading...</td></tr>
              ) : products.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-slate-400">No products found</td></tr>
              ) : products.map(p => {
                const isLow = p.stock <= p.lowStockThreshold && p.stock > 0;
                const isOut = p.stock === 0;
                return (
                  <tr key={p._id} className="table-row">
                    <td className="table-td">
                      <div className="font-medium text-slate-900 text-sm">{p.name}</div>
                      <div className="text-xs text-slate-400">{p.composition}</div>
                      <div className="text-xs text-slate-400">{p.manufacturer} · {p.packSize}</div>
                    </td>
                    <td className="table-td">
                      <span className="badge bg-blue-50 text-blue-700">{p.category}</span>
                    </td>
                    <td className="table-td">
                      <div className="font-semibold text-sm">₹{p.price}</div>
                      <div className="text-xs text-slate-400 line-through">₹{p.mrp}</div>
                      <div className="text-xs text-slate-400">+{p.gstRate}% GST</div>
                    </td>
                    <td className="table-td">
                      <div className={`font-semibold text-sm ${isOut ? 'text-red-600' : isLow ? 'text-amber-600' : 'text-emerald-600'}`}>
                        {p.stock} {p.unit}
                      </div>
                      {isLow && <div className="text-xs text-amber-500">⚠ Low stock</div>}
                      {isOut && <div className="text-xs text-red-500">Out of stock</div>}
                    </td>
                    <td className="table-td">
                      <span className={`badge ${p.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                        {p.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="table-td">
                      <div className="flex gap-1.5">
                        <button onClick={() => setModal(p)} className="btn-secondary px-2.5 py-1.5 text-xs">Edit</button>
                        <button onClick={() => deleteProduct(p._id, p.name)} className="btn-danger px-2.5 py-1.5 text-xs">Deactivate</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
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
