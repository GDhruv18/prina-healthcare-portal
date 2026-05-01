import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const BUSINESS_TYPES = [
  { value: 'hospital', label: 'Hospital' },
  { value: 'clinic', label: 'Clinic' },
  { value: 'doctor', label: 'Doctor (Private Practice)' },
  { value: 'medical_store', label: 'Medical Store / Pharmacy' },
  { value: 'other', label: 'Other' },
];

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    businessName: '', businessType: '', phone: '',
    gstin: '', licenseNumber: '',
    address: { street: '', city: '', state: '', pincode: '' }
  });

  const handle = e => {
    const { name, value } = e.target;
    if (name.startsWith('address.')) {
      const field = name.split('.')[1];
      setForm(p => ({ ...p, address: { ...p.address, [field]: value } }));
    } else {
      setForm(p => ({ ...p, [name]: value }));
    }
  };

  const nextStep = () => {
    if (step === 1) {
      if (!form.name || !form.email || !form.password) return toast.error('Fill all required fields');
      if (form.password !== form.confirmPassword) return toast.error('Passwords do not match');
      if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    }
    if (step === 2) {
      if (!form.businessName || !form.businessType || !form.phone) return toast.error('Fill all required fields');
    }
    setStep(p => p + 1);
  };

  const submit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const { confirmPassword, ...payload } = form;
      await register(payload);
      toast.success('Registration submitted! Awaiting admin approval.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-xl">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-9 h-9 bg-primary-700 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-lg">P</span>
            </div>
            <span className="text-primary-900 font-display font-bold text-xl">Prina Healthcare</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Register your business</h1>
          <p className="text-slate-500 text-sm mt-1">Get access to bulk pharmaceutical ordering</p>
        </div>

        {/* Step indicators */}
        <div className="flex items-center justify-center gap-2 mb-6">
          {['Account', 'Business', 'Address'].map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors
                ${step > i + 1 ? 'bg-emerald-500 text-white' : step === i + 1 ? 'bg-primary-700 text-white' : 'bg-slate-200 text-slate-500'}`}>
                {step > i + 1 ? '✓' : i + 1}
              </div>
              <span className={`text-xs font-medium ${step === i + 1 ? 'text-primary-700' : 'text-slate-400'}`}>{s}</span>
              {i < 2 && <div className={`w-8 h-px ${step > i + 1 ? 'bg-emerald-400' : 'bg-slate-200'}`} />}
            </div>
          ))}
        </div>

        <div className="card p-6">
          {/* Step 1: Account */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="font-semibold text-slate-800 mb-4">Account Information</h2>
              <div>
                <label className="label">Full Name *</label>
                <input name="name" className="input" placeholder="Dr. John Smith" value={form.name} onChange={handle} />
              </div>
              <div>
                <label className="label">Work Email *</label>
                <input name="email" type="email" className="input" placeholder="you@company.com" value={form.email} onChange={handle} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Password *</label>
                  <input name="password" type="password" className="input" placeholder="Min 6 characters" value={form.password} onChange={handle} />
                </div>
                <div>
                  <label className="label">Confirm Password *</label>
                  <input name="confirmPassword" type="password" className="input" placeholder="Repeat password" value={form.confirmPassword} onChange={handle} />
                </div>
              </div>
              <button type="button" onClick={nextStep} className="btn-primary w-full justify-center py-2.5">Next →</button>
            </div>
          )}

          {/* Step 2: Business */}
          {step === 2 && (
            <div className="space-y-4">
              <h2 className="font-semibold text-slate-800 mb-4">Business Details</h2>
              <div>
                <label className="label">Business / Facility Name *</label>
                <input name="businessName" className="input" placeholder="City General Hospital" value={form.businessName} onChange={handle} />
              </div>
              <div>
                <label className="label">Business Type *</label>
                <select name="businessType" className="input" value={form.businessType} onChange={handle}>
                  <option value="">Select type...</option>
                  {BUSINESS_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Phone Number *</label>
                <input name="phone" className="input" placeholder="+91 98765 43210" value={form.phone} onChange={handle} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">GSTIN (optional)</label>
                  <input name="gstin" className="input" placeholder="27AAXCP1234Q1ZB" value={form.gstin} onChange={handle} />
                </div>
                <div>
                  <label className="label">Drug License No. (optional)</label>
                  <input name="licenseNumber" className="input" placeholder="MH-DL-2019-001" value={form.licenseNumber} onChange={handle} />
                </div>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(1)} className="btn-secondary flex-1 justify-center">← Back</button>
                <button type="button" onClick={nextStep} className="btn-primary flex-1 justify-center">Next →</button>
              </div>
            </div>
          )}

          {/* Step 3: Address */}
          {step === 3 && (
            <form onSubmit={submit} className="space-y-4">
              <h2 className="font-semibold text-slate-800 mb-4">Delivery Address</h2>
              <div>
                <label className="label">Street Address</label>
                <input name="address.street" className="input" placeholder="42 MG Road, Near Post Office" value={form.address.street} onChange={handle} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">City</label>
                  <input name="address.city" className="input" placeholder="Mumbai" value={form.address.city} onChange={handle} />
                </div>
                <div>
                  <label className="label">State</label>
                  <input name="address.state" className="input" placeholder="Maharashtra" value={form.address.state} onChange={handle} />
                </div>
              </div>
              <div>
                <label className="label">PIN Code</label>
                <input name="address.pincode" className="input" placeholder="400001" value={form.address.pincode} onChange={handle} />
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-700">
                ⓘ Your account will be reviewed by our team within 24 hours. You'll receive access once approved.
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(2)} className="btn-secondary flex-1 justify-center">← Back</button>
                <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
                  {loading ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Submitting...</> : 'Submit Registration'}
                </button>
              </div>
            </form>
          )}
        </div>

        <p className="mt-4 text-center text-sm text-slate-500">
          Already registered? <Link to="/login" className="text-primary-700 font-medium hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
