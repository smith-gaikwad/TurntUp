import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { User, Mail, Lock, Phone, Eye, EyeOff, Ticket, ArrowRight, Sparkles } from 'lucide-react';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', phone: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const { error, success } = useToast();
  const navigate = useNavigate();

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const getPasswordStrength = () => {
    const p = form.password;
    if (!p) return { label: '', color: '', width: '0%' };
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    if (score <= 1) return { label: 'Weak', color: '#FF3A3A', width: '25%' };
    if (score === 2) return { label: 'Fair', color: '#FF9500', width: '50%' };
    if (score === 3) return { label: 'Good', color: '#F5E642', width: '75%' };
    return { label: 'Strong', color: '#3CC87A', width: '100%' };
  };

  const strength = getPasswordStrength();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) { error('Passwords do not match'); return; }
    if (!agree) { error('Please agree to the terms'); return; }
    setLoading(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password, phone: form.phone || undefined });
      success('Account created successfully!');
      navigate('/');
    } catch (err) {
      const msg = err.response?.data?.errors?.[0]?.message || err.response?.data?.message || 'Registration failed';
      error(msg);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-[90vh] flex">
      {/* Left — Concert visual (hidden on mobile) */}
      <div className="hidden lg:block lg:w-1/2 relative overflow-hidden">
        <img src="/posters/2.png" alt="Concert" className="absolute inset-0 w-full h-full object-cover animate-kenburns" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#050507]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050507]/80 via-transparent to-[#050507]/40" />
        <div className="absolute inset-0 bg-primary/30" />

        {/* Promo text */}
        <div className="absolute bottom-12 left-8 right-12">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-accent" />
            <span className="text-xs text-accent font-medium uppercase tracking-wider">Join The Club</span>
          </div>
          <h2 className="font-bebas text-5xl tracking-wider text-white leading-tight">
            Never Miss<br />A Live Show
          </h2>
          <p className="text-white/40 text-sm mt-3 max-w-sm">
            Create an account to track your favorite artists, book tickets instantly, and access exclusive drops.
          </p>
        </div>
      </div>

      {/* Right — Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-14 h-14 bg-accent/10 border border-accent/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Ticket className="w-7 h-7 text-accent" />
            </div>
            <h1 className="font-bebas text-4xl tracking-wider">Create Account</h1>
            <p className="text-text-dim text-sm mt-1">Join TurntUp and never miss a show</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs text-text-muted block mb-1.5 font-medium">Full Name *</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-dim" />
                <input type="text" name="name" value={form.name} onChange={handleChange} required
                  className="w-full pl-11 pr-4 py-3 bg-surface border border-border-base rounded-xl text-sm text-text-primary placeholder:text-text-dim focus:border-accent/50 focus:shadow-lg focus:shadow-accent/5 transition-all" placeholder="John Doe" />
              </div>
            </div>
            <div>
              <label className="text-xs text-text-muted block mb-1.5 font-medium">Email Address *</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-dim" />
                <input type="email" name="email" value={form.email} onChange={handleChange} required
                  className="w-full pl-11 pr-4 py-3 bg-surface border border-border-base rounded-xl text-sm text-text-primary placeholder:text-text-dim focus:border-accent/50 focus:shadow-lg focus:shadow-accent/5 transition-all" placeholder="you@email.com" />
              </div>
            </div>
            <div>
              <label className="text-xs text-text-muted block mb-1.5 font-medium">Password *</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-dim" />
                <input type={showPassword ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange} required
                  className="w-full pl-11 pr-11 py-3 bg-surface border border-border-base rounded-xl text-sm text-text-primary placeholder:text-text-dim focus:border-accent/50 focus:shadow-lg focus:shadow-accent/5 transition-all" placeholder="Min 8 chars, 1 uppercase, 1 number" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-text-dim hover:text-text-muted transition">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {form.password && (
                <div className="mt-2">
                  <div className="h-1 bg-surface-3 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-300" style={{ width: strength.width, background: strength.color }} />
                  </div>
                  <p className="text-xs mt-1" style={{ color: strength.color }}>{strength.label}</p>
                </div>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-text-muted block mb-1.5 font-medium">Confirm Password *</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-dim" />
                  <input type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} required
                    className="w-full pl-11 pr-4 py-3 bg-surface border border-border-base rounded-xl text-sm text-text-primary placeholder:text-text-dim focus:border-accent/50 focus:shadow-lg focus:shadow-accent/5 transition-all" placeholder="Re-enter password" />
                </div>
              </div>
              <div>
                <label className="text-xs text-text-muted block mb-1.5 font-medium">Phone</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-dim" />
                  <input type="tel" name="phone" value={form.phone} onChange={handleChange}
                    className="w-full pl-11 pr-4 py-3 bg-surface border border-border-base rounded-xl text-sm text-text-primary placeholder:text-text-dim focus:border-accent/50 focus:shadow-lg focus:shadow-accent/5 transition-all" placeholder="9876543210" />
                </div>
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-text-muted cursor-pointer mt-2">
              <input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} className="w-4 h-4 rounded accent-accent" />
              I agree to the Terms & Conditions
            </label>

            <button type="submit" disabled={loading}
              className="w-full py-3.5 rounded-xl bg-accent text-primary font-bold text-sm hover:shadow-xl hover:shadow-accent/15 hover:scale-[1.01] active:scale-[0.99] transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2 mt-2">
              {loading ? 'Creating account...' : <><span>Create Account</span><ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>

          <p className="text-center text-text-muted text-sm mt-8">
            Already have an account? <Link to="/login" className="text-accent hover:underline font-medium">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
