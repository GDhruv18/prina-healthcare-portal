import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const navLinks = [
  { to: '/admin', label: 'Dashboard', icon: '📊', end: true },
  { to: '/admin/orders', label: 'Orders', icon: '📦' },
  { to: '/admin/products', label: 'Products', icon: '💊' },
  { to: '/admin/customers', label: 'Customers', icon: '👥' },
  { to: '/admin/analytics', label: 'Analytics', icon: '📈' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-4 py-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-primary-900 rounded-xl flex items-center justify-center">
            <span className="text-white font-bold text-lg">P</span>
          </div>
          <div>
            <div className="font-display font-bold text-primary-900 text-sm leading-none">Prina Healthcare</div>
            <div className="text-xs text-red-500 font-semibold mt-0.5">Admin Panel</div>
          </div>
        </div>
      </div>

      <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
        <div className="text-xs text-slate-500">Admin</div>
        <div className="font-semibold text-slate-800 text-sm">{user?.name}</div>
        <div className="text-xs text-emerald-600">● Active</div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navLinks.map(link => (
          <NavLink key={link.to} to={link.to} end={link.end}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={() => setSidebarOpen(false)}>
            <span className="text-base">{link.icon}</span>
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="px-3 py-4 border-t border-slate-100">
        <button onClick={handleLogout} className="sidebar-link w-full text-red-500 hover:bg-red-50 hover:text-red-600">
          <span>🚪</span> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <aside className="hidden lg:flex w-60 flex-col bg-white border-r border-slate-100 flex-shrink-0">
        <SidebarContent />
      </aside>

      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-64 bg-white flex flex-col h-full shadow-xl z-50">
            <SidebarContent />
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-14 bg-white border-b border-slate-100 flex items-center px-4 gap-4 flex-shrink-0">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-1.5 hover:bg-slate-100 rounded-lg">
            <div className="space-y-1">
              <div className="w-5 h-0.5 bg-slate-600" /><div className="w-5 h-0.5 bg-slate-600" /><div className="w-5 h-0.5 bg-slate-600" />
            </div>
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-2">
            <div className="px-2.5 py-1 bg-red-100 text-red-700 text-xs font-semibold rounded-full">ADMIN</div>
            <div className="w-8 h-8 bg-primary-900 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-sm">{user?.name?.[0]}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
