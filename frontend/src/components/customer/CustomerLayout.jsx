import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const navLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: '🏠' },
  { to: '/catalog', label: 'Medicine Catalog', icon: '💊' },
  { to: '/cart', label: 'Cart', icon: '🛒', showBadge: true },
  { to: '/orders', label: 'My Orders', icon: '📦' },
  { to: '/profile', label: 'Profile', icon: '👤' },
];

export default function CustomerLayout() {
  const { user, logout, isPending } = useAuth();
  const { itemCount } = useCart();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-4 py-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-primary-700 rounded-xl flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-lg">P</span>
          </div>
          <div>
            <div className="font-display font-bold text-primary-900 text-sm leading-none">Prina Healthcare</div>
            <div className="text-slate-400 text-xs mt-0.5">B2B Portal</div>
          </div>
        </div>
      </div>

      {/* User info */}
      <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
        <div className="text-xs text-slate-500 mb-0.5">Logged in as</div>
        <div className="font-semibold text-slate-800 text-sm truncate">{user?.businessName || user?.name}</div>
        <div className="text-xs text-slate-400 capitalize">{user?.businessType?.replace('_', ' ') || 'Customer'}</div>
        {isPending && (
          <div className="mt-2 text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-md">
            ⚠ Account pending approval
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navLinks.map(link => (
          <NavLink key={link.to} to={link.to}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={() => setSidebarOpen(false)}>
            <span className="text-base">{link.icon}</span>
            <span>{link.label}</span>
            {link.showBadge && itemCount > 0 && (
              <span className="ml-auto bg-primary-100 text-primary-700 text-xs font-bold px-2 py-0.5 rounded-full">
                {itemCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-slate-100">
        <button onClick={handleLogout}
          className="sidebar-link w-full text-red-500 hover:bg-red-50 hover:text-red-600">
          <span>🚪</span> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-60 flex-col bg-white border-r border-slate-100 flex-shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-64 bg-white flex flex-col h-full shadow-xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="h-14 bg-white border-b border-slate-100 flex items-center px-4 gap-4 flex-shrink-0">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-1.5 hover:bg-slate-100 rounded-lg">
            <div className="space-y-1">
              <div className="w-5 h-0.5 bg-slate-600" />
              <div className="w-5 h-0.5 bg-slate-600" />
              <div className="w-5 h-0.5 bg-slate-600" />
            </div>
          </button>
          <div className="flex-1" />
          <NavLink to="/cart" className="relative p-2 hover:bg-slate-100 rounded-lg">
            <span className="text-xl">🛒</span>
            {itemCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-primary-700 text-white text-xs rounded-full flex items-center justify-center font-bold">
                {itemCount > 9 ? '9+' : itemCount}
              </span>
            )}
          </NavLink>
          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
            <span className="text-primary-700 font-bold text-sm">{user?.name?.[0]?.toUpperCase()}</span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {isPending ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
              <div className="text-5xl">⏳</div>
              <h2 className="text-xl font-bold text-slate-800">Account Pending Approval</h2>
              <p className="text-slate-500 max-w-sm text-sm">
                Our team is reviewing your registration. You'll receive access once approved, usually within 24 hours.
              </p>
            </div>
          ) : (
            <Outlet />
          )}
        </main>
      </div>
    </div>
  );
}
