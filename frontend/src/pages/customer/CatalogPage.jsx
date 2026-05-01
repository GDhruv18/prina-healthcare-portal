import { useState, useEffect, useCallback } from 'react';
import api from '../../utils/api';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';

const CATEGORIES = [
  'All', 'Antibiotics', 'Analgesics', 'Antidiabetics', 'Antihypertensives',
  'Antihistamines', 'Antacids', 'Vitamins & Supplements', 'Cardiovascular',
  'Dermatology', 'Respiratory', 'Gastrointestinal', 'Neurology', 'Other'
];

function ProductCard({ product }) {
  const { addItem } = useCart();
  const [qty, setQty] = useState(product.minOrderQty || 1);

  const handleAdd = () => {
    if (product.stock === 0) return toast.error('Out of stock');
    addItem(product, qty);
  };

  const isLow = product.stock > 0 && product.stock <= product.lowStockThreshold;
  const isOut = product.stock === 0;
  const discount = product.mrp > product.price ? Math.round(((product.mrp - product.price) / product.mrp) * 100) : 0;
  const fmt = n => `₹${n.toFixed(2)}`;

  return (
    <div className={`card p-4 flex flex-col gap-3 transition-shadow hover:shadow-card-hover ${isOut ? 'opacity-60' : ''}`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-slate-900 text-sm leading-tight truncate">{product.name}</h3>
          <p className="text-xs text-slate-400 mt-0.5 truncate">{product.composition}</p>
        </div>
        {discount > 0 && (
          <span className="badge bg-emerald-100 text-emerald-700 flex-shrink-0">{discount}% off</span>
        )}
      </div>

      {/* Meta */}
      <div className="flex flex-wrap gap-1.5">
        <span className="badge bg-blue-50 text-blue-600">{product.category}</span>
        <span className="badge bg-slate-100 text-slate-600">{product.form}</span>
        {product.prescriptionRequired && <span className="badge bg-orange-50 text-orange-600">Rx</span>}
      </div>

      <div className="text-xs text-slate-500 space-y-0.5">
        <div><span className="font-medium">Mfr:</span> {product.manufacturer}</div>
        <div><span className="font-medium">Pack:</span> {product.packSize}</div>
        {product.strength && <div><span className="font-medium">Strength:</span> {product.strength}</div>}
      </div>

      {/* Price */}
      <div className="flex items-end gap-2">
        <span className="text-xl font-bold text-primary-900">{fmt(product.price)}</span>
        {discount > 0 && <span className="text-xs text-slate-400 line-through">{fmt(product.mrp)}</span>}
        <span className="text-xs text-slate-400 ml-auto">+{product.gstRate}% GST</span>
      </div>

      {/* Stock */}
      <div className={`text-xs font-medium flex items-center gap-1 ${isOut ? 'text-red-500' : isLow ? 'text-amber-600' : 'text-emerald-600'}`}>
        <div className={`w-1.5 h-1.5 rounded-full ${isOut ? 'bg-red-500' : isLow ? 'bg-amber-500' : 'bg-emerald-500'}`} />
        {isOut ? 'Out of Stock' : isLow ? `Low Stock (${product.stock} left)` : `In Stock (${product.stock})`}
      </div>

      {/* Add to cart */}
      {!isOut && (
        <div className="flex gap-2 items-center mt-auto">
          <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden">
            <button onClick={() => setQty(q => Math.max(product.minOrderQty || 1, q - (product.minOrderQty || 1)))}
              className="px-2.5 py-1.5 text-slate-600 hover:bg-slate-100 text-sm font-bold">−</button>
            <span className="px-3 text-sm font-semibold text-slate-800 min-w-[2.5rem] text-center">{qty}</span>
            <button onClick={() => setQty(q => Math.min(product.stock, q + (product.minOrderQty || 1)))}
              className="px-2.5 py-1.5 text-slate-600 hover:bg-slate-100 text-sm font-bold">+</button>
          </div>
          <button onClick={handleAdd} className="btn-primary flex-1 justify-center py-1.5 text-xs">Add to Cart</button>
        </div>
      )}
      {!isOut && product.minOrderQty > 1 && (
        <p className="text-xs text-slate-400">Min. order: {product.minOrderQty} units</p>
      )}
    </div>
  );
}

export default function CatalogPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('name');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [searchInput, setSearchInput] = useState('');

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page, limit: 12, sortBy, sortOrder: 'asc'
      });
      if (search) params.set('search', search);
      if (category !== 'All') params.set('category', category);
      if (inStockOnly) params.set('inStock', 'true');

      const res = await api.get(`/products?${params}`);
      setProducts(res.data.products || []);
      setPagination(res.data.pagination || {});
    } catch { setProducts([]); }
    setLoading(false);
  }, [search, category, inStockOnly, sortBy, page]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  useEffect(() => {
    const t = setTimeout(() => { setSearch(searchInput); setPage(1); }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const handleCategoryChange = c => { setCategory(c); setPage(1); };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold text-slate-900">Medicine Catalog</h1>
        <span className="text-sm text-slate-500">{pagination.total || 0} products</span>
      </div>

      {/* Search + Filters */}
      <div className="card p-4 space-y-3">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
            <input className="input pl-8" placeholder="Search by name, composition, manufacturer..."
              value={searchInput} onChange={e => setSearchInput(e.target.value)} />
          </div>
          <select className="input w-40" value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="name">Name A-Z</option>
            <option value="price">Price Low-High</option>
            <option value="-price">Price High-Low</option>
            <option value="manufacturer">Manufacturer</option>
          </select>
        </div>

        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => handleCategoryChange(c)}
              className={`flex-shrink-0 px-3 py-1.5 text-xs font-medium rounded-full border transition-colors
                ${category === c ? 'bg-primary-700 text-white border-primary-700' : 'bg-white text-slate-600 border-slate-200 hover:border-primary-300'}`}>
              {c}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input type="checkbox" id="instock" checked={inStockOnly} onChange={e => { setInStockOnly(e.target.checked); setPage(1); }}
            className="w-4 h-4 accent-primary-700" />
          <label htmlFor="instock" className="text-sm text-slate-600 cursor-pointer">In-stock only</label>
        </div>
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array(8).fill(0).map((_, i) => (
            <div key={i} className="card p-4 h-52 animate-pulse bg-slate-100" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-5xl mb-3">🔍</div>
          <p className="font-medium text-slate-700">No medicines found</p>
          <p className="text-slate-400 text-sm mt-1">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {products.map(p => <ProductCard key={p._id} product={p} />)}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            className="btn-secondary px-3 py-1.5 text-xs disabled:opacity-40">← Prev</button>
          <span className="text-sm text-slate-600 font-medium">Page {page} of {pagination.pages}</span>
          <button onClick={() => setPage(p => Math.min(pagination.pages, p + 1))} disabled={page === pagination.pages}
            className="btn-secondary px-3 py-1.5 text-xs disabled:opacity-40">Next →</button>
        </div>
      )}
    </div>
  );
}
