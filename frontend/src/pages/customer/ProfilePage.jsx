import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [tab, setTab] = useState('profile');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '', phone: user?.phone || '',
    businessName: user?.businessName || '',
    address: user?.address || { street: '', city: '', state: '', pincode: '' },
    gstin: user?.gstin || '', licenseNumber: user?.licenseNumber || ''
  });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' });

  const handle = e => {
    const { name, value } = e.target;
    if (name.startsWith('address.')) {
      setForm(p => ({ ...p, address: { ...p.address, [name.split('.')[1]]: value } }));
    } else setForm(p => ({ ...p, [name]: value }));
  };

  const saveProfile = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put('/auth/profile', form);
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Update failed');
    } finally { setSaving(false); }
  };

  const changePassword = async e => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirm) return toast.error('Passwords do not match');
    setSaving(true);
    try {
      await api.post('/auth/change-password', { currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      toast.success('Password changed!');
      setPasswords({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    } finally { setSaving(false); }
  };

  const BUSINESS_TYPE_LABELS = { hospital: 'Hospital', clinic: 'Clinic', doctor: 'Doctor', medical_store: 'Medical Store', other: 'Other' };

  return (
    <div className="space-y-5 max-w-2xl">
      <h1 className="text-2xl font-display font-bold text-slate-900">My Profile</h1>

      {/* Account status badge */}
      <div className={`card p-4 flex items-center gap-3 border ${user?.status === 'approved' ? 'border-emerald-200 bg-emerald-50' : 'border-amber-200 bg-amber-50'}`}>
        <div className={`w-3 h-3 rounded-full ${user?.status === 'approved' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
        <div>
          <div className={`font-semibold text-sm ${user?.status === 'approved' ? 'text-emerald-800' : 'text-amber-800'}`}>
            Account {user?.status === 'approved' ? 'Active & Approved' : 'Pending Approval'}
          </div>
          <div className="text-xs text-slate-500">{user?.email} · {BUSINESS_TYPE_LABELS[user?.businessType] || ''}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-lg w-fit">
        {['profile', 'password'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors capitalize
              ${tab === t ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
            {t === 'profile' ? 'Profile Details' : 'Change Password'}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <form onSubmit={saveProfile} className="card p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Full Name</label>
              <input name="name" className="input" value={form.name} onChange={handle} />
            </div>
            <div>
              <label className="label">Phone</label>
              <input name="phone" className="input" value={form.phone} onChange={handle} />
            </div>
          </div>
          <div>
            <label className="label">Business Name</label>
            <input name="businessName" className="input" value={form.businessName} onChange={handle} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">GSTIN</label>
              <input name="gstin" className="input" value={form.gstin} onChange={handle} placeholder="27AAXCP1234Q1ZB" />
            </div>
            <div>
              <label className="label">Drug License No.</label>
              <input name="licenseNumber" className="input" value={form.licenseNumber} onChange={handle} />
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <h3 className="font-medium text-slate-700 mb-3">Delivery Address</h3>
            <div className="space-y-3">
              <div>
                <label className="label">Street Address</label>
                <input name="address.street" className="input" value={form.address.street} onChange={handle} />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="label">City</label>
                  <input name="address.city" className="input" value={form.address.city} onChange={handle} />
                </div>
                <div>
                  <label className="label">State</label>
                  <input name="address.state" className="input" value={form.address.state} onChange={handle} />
                </div>
                <div>
                  <label className="label">PIN</label>
                  <input name="address.pincode" className="input" value={form.address.pincode} onChange={handle} />
                </div>
              </div>
            </div>
          </div>

          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      )}

      {tab === 'password' && (
        <form onSubmit={changePassword} className="card p-6 space-y-4">
          <div>
            <label className="label">Current Password</label>
            <input type="password" className="input" value={passwords.currentPassword}
              onChange={e => setPasswords(p => ({ ...p, currentPassword: e.target.value }))} />
          </div>
          <div>
            <label className="label">New Password</label>
            <input type="password" className="input" value={passwords.newPassword}
              onChange={e => setPasswords(p => ({ ...p, newPassword: e.target.value }))} />
          </div>
          <div>
            <label className="label">Confirm New Password</label>
            <input type="password" className="input" value={passwords.confirm}
              onChange={e => setPasswords(p => ({ ...p, confirm: e.target.value }))} />
          </div>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Updating...' : 'Change Password'}
          </button>
        </form>
      )}
    </div>
  );
}
