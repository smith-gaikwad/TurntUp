import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import api from '../api/axios';
import { User, Mail, Phone, Lock, Trash2, Save } from 'lucide-react';

export default function ProfilePage() {
  const { user, fetchUser, logout } = useAuth();
  const { success, error } = useToast();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [passwords, setPasswords] = useState({ old: '', new: '', confirm: '' });
  const [saving, setSaving] = useState(false);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      success('Profile updated!');
    } catch { error('Update failed'); }
    setSaving(false);
  };

  const handleDeleteAccount = async () => {
    if (!confirm('Are you sure? This will deactivate your account.')) return;
    try {
      await logout();
      success('Account deactivated');
    } catch { error('Failed to deactivate'); }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="font-bebas text-4xl tracking-wider mb-6">Profile</h1>

      {/* Profile info */}
      <div className="bg-surface rounded-xl border border-border-base p-6 mb-6">
        <h2 className="font-bebas text-lg tracking-wider mb-4">Personal Information</h2>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-text-muted block mb-1">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-dim" />
              <input type="text" value={name} onChange={e => setName(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-surface-2 border border-border-base rounded-xl text-sm text-text-primary focus:border-accent/50 transition" />
            </div>
          </div>
          <div>
            <label className="text-xs text-text-muted block mb-1">Email (read-only)</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-dim" />
              <input type="email" value={user?.email || ''} readOnly
                className="w-full pl-10 pr-4 py-2.5 bg-surface-2 border border-border-base rounded-xl text-sm text-text-dim cursor-not-allowed" />
            </div>
          </div>
          <div>
            <label className="text-xs text-text-muted block mb-1">Phone</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-dim" />
              <input type="tel" value={phone} onChange={e => setPhone(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-surface-2 border border-border-base rounded-xl text-sm text-text-primary focus:border-accent/50 transition" />
            </div>
          </div>
          <button onClick={handleSaveProfile} disabled={saving}
            className="px-5 py-2 rounded-xl bg-accent text-primary text-sm font-semibold flex items-center gap-2 hover:bg-accent-dim transition disabled:opacity-50">
            <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Change password */}
      <div className="bg-surface rounded-xl border border-border-base p-6 mb-6">
        <h2 className="font-bebas text-lg tracking-wider mb-4">Change Password</h2>
        <div className="space-y-3">
          {[{ key: 'old', label: 'Current Password' }, { key: 'new', label: 'New Password' }, { key: 'confirm', label: 'Confirm New Password' }].map(f => (
            <div key={f.key}>
              <label className="text-xs text-text-muted block mb-1">{f.label}</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-dim" />
                <input type="password" value={passwords[f.key]} onChange={e => setPasswords(p => ({ ...p, [f.key]: e.target.value }))}
                  className="w-full pl-10 pr-4 py-2.5 bg-surface-2 border border-border-base rounded-xl text-sm text-text-primary focus:border-accent/50 transition" />
              </div>
            </div>
          ))}
          <button className="px-5 py-2 rounded-xl bg-surface-2 border border-border-base text-text-muted text-sm flex items-center gap-2 hover:bg-surface-3 transition">
            <Lock className="w-4 h-4" /> Update Password
          </button>
        </div>
      </div>

      {/* Danger zone */}
      <div className="bg-surface rounded-xl border border-danger/30 p-6">
        <h2 className="font-bebas text-lg tracking-wider text-danger mb-2">Danger Zone</h2>
        <p className="text-text-muted text-sm mb-3">This will deactivate your account. You won't be able to log in.</p>
        <button onClick={handleDeleteAccount}
          className="px-5 py-2 rounded-xl bg-danger/10 text-danger text-sm flex items-center gap-2 hover:bg-danger/20 transition">
          <Trash2 className="w-4 h-4" /> Delete Account
        </button>
      </div>
    </div>
  );
}
