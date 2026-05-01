import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handle = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    if (!form.email || !form.password) return toast.error('Please fill all fields');
    setLoading(true);
    try {
      await login(form.email, form.password);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary-900 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-64 h-64 rounded-full bg-white" />
          <div className="absolute bottom-32 right-10 w-96 h-96 rounded-full bg-primary-400" />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
              <span className="text-primary-900 font-bold text-lg">P</span>
            </div>
            <span className="text-white font-display font-bold text-xl tracking-tight">Prina Healthcare</span>
          </div>
          <p className="text-primary-300 text-sm">B2B Pharmaceutical Distribution</p>
        </div>
        <div className="relative z-10">
          <h2 className="text-white font-display text-4xl font-bold leading-tight mb-4">
            Medicines delivered<br />to your business.
          </h2>
          <p className="text-primary-300 text-base leading-relaxed">
            Trusted by 500+ hospitals, clinics, and medical stores across India. Order bulk medicines with ease.
          </p>
          <div className="mt-8 flex gap-8">
            {[['500+', 'Customers'], ['15K+', 'Medicines'], ['99%', 'On-time Delivery']].map(([n, l]) => (
              <div key={l}>
                <div className="text-white font-bold text-2xl">{n}</div>
                <div className="text-primary-400 text-sm">{l}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative z-10 text-primary-500 text-xs">
          © 2024 Prina Healthcare. All rights reserved.
        </div>
      </div>

      {/* Right - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-slate-50">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-primary-700 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">P</span>
            </div>
            <span className="text-primary-900 font-bold text-lg">Prina Healthcare</span>
          </div>

          <div className="card p-8">
            <h1 className="text-2xl font-display font-bold text-slate-900 mb-1">Sign in</h1>
            <p className="text-slate-500 text-sm mb-6">Access your procurement dashboard</p>

            {/* Demo credentials */}
            <div className="mb-5 p-3 bg-blue-50 border border-blue-100 rounded-lg text-xs text-blue-700 space-y-1">
              <p className="font-semibold">Demo credentials:</p>
              <p>Admin: admin@prinahealthcare.com / Admin@123</p>
              <p>Customer: rajesh@cityhospital.com / Customer@123</p>
            </div>

            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="label">Email address</label>
                <input name="email" type="email" className="input" placeholder="you@company.com"
                  value={form.email} onChange={handle} autoComplete="email" />
              </div>
              <div>
                <label className="label">Password</label>
                <div className="relative">
                  <input name="password" type={showPass ? 'text' : 'password'} className="input pr-10"
                    placeholder="••••••••" value={form.password} onChange={handle} autoComplete="current-password" />
                  <button type="button" onClick={() => setShowPass(p => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs">
                    {showPass ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5 mt-2">
                {loading ? (
                  <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Signing in...</>
                ) : 'Sign In'}
              </button>
            </form>

            <p className="mt-5 text-center text-sm text-slate-500">
              New to Prina Healthcare?{' '}
              <Link to="/register" className="text-primary-700 font-medium hover:underline">Register your business</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
