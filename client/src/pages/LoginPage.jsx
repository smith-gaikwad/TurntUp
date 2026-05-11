import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { Mail, Lock, Eye, EyeOff, Ticket, ArrowRight, Sparkles } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { error, success } = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password, isAdmin ? 'admin' : 'customer');
      success('Welcome back!');
      navigate(isAdmin ? '/admin/dashboard' : (next || '/'));
    } catch (err) {
      error(err.response?.data?.message || 'Login failed');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-[90vh] flex">
      {/* Left — Concert visual (hidden on mobile) */}
      <div className="hidden lg:block lg:w-1/2 relative overflow-hidden">
        <img src="/posters/1.png" alt="Concert" className="absolute inset-0 w-full h-full object-cover animate-kenburns" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#050507]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050507]/80 via-transparent to-[#050507]/40" />
        <div className="absolute inset-0 bg-primary/30" />

        {/* Promo text */}
        <div className="absolute bottom-12 left-8 right-12">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-accent" />
            <span className="text-xs text-accent font-medium uppercase tracking-wider">Premium Experience</span>
          </div>
          <h2 className="font-bebas text-5xl tracking-wider text-white leading-tight">
            Your Next Concert<br />Awaits
          </h2>
          <p className="text-white/40 text-sm mt-3 max-w-sm">
            Join thousands of music lovers. Book tickets to the hottest concerts in India.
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
            <h1 className="font-bebas text-4xl tracking-wider">Welcome Back</h1>
            <p className="text-text-dim text-sm mt-1">Sign in to access your tickets & bookings</p>
          </div>

          {/* Role toggle */}
          <div className="flex bg-surface-2 rounded-xl p-1 mb-6 border border-border-base">
            <button onClick={() => setIsAdmin(false)} className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${!isAdmin ? 'bg-accent text-primary shadow-lg shadow-accent/10' : 'text-text-muted hover:text-text-primary'}`}>Customer</button>
            <button onClick={() => setIsAdmin(true)} className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${isAdmin ? 'bg-accent text-primary shadow-lg shadow-accent/10' : 'text-text-muted hover:text-text-primary'}`}>Admin</button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-xs text-text-muted block mb-2 font-medium">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-dim" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                  className="w-full pl-11 pr-4 py-3 bg-surface border border-border-base rounded-xl text-sm text-text-primary placeholder:text-text-dim focus:border-accent/50 focus:shadow-lg focus:shadow-accent/5 transition-all"
                  placeholder="Enter your email" />
              </div>
            </div>
            <div>
              <label className="text-xs text-text-muted block mb-2 font-medium">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-dim" />
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required
                  className="w-full pl-11 pr-11 py-3 bg-surface border border-border-base rounded-xl text-sm text-text-primary placeholder:text-text-dim focus:border-accent/50 focus:shadow-lg focus:shadow-accent/5 transition-all"
                  placeholder="Enter your password" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-text-dim hover:text-text-muted transition">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <button type="button" onClick={() => alert('Password reset email sent (mock)')} className="text-xs text-accent hover:underline">Forgot password?</button>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3.5 rounded-xl bg-accent text-primary font-bold text-sm hover:shadow-xl hover:shadow-accent/15 hover:scale-[1.01] active:scale-[0.99] transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2">
              {loading ? 'Signing in...' : <><span>Sign In</span><ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>

          <p className="text-center text-text-muted text-sm mt-8">
            Don't have an account?{' '}
            <Link to="/register" className="text-accent hover:underline font-medium">Create Account</Link>
          </p>

          {/* Test credentials */}
          <div className="mt-8 p-4 bg-surface rounded-xl border border-border-base text-xs text-text-dim">
            <p className="font-medium text-text-muted mb-2 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-accent" /> Demo Credentials
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-surface-2 rounded-lg px-3 py-2">
                <p className="text-text-muted text-[10px] uppercase tracking-wider mb-0.5">Customer</p>
                <p>test@user.com</p>
                <p>Test@123</p>
              </div>
              <div className="bg-surface-2 rounded-lg px-3 py-2">
                <p className="text-text-muted text-[10px] uppercase tracking-wider mb-0.5">Admin</p>
                <p>admin@cts.in</p>
                <p>Admin@123</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
