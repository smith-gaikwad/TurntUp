import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Menu, X, Ticket, User, LogOut, LayoutDashboard, ChevronDown } from 'lucide-react';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setIsOpen(false);
    setShowDropdown(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-accent/20 transition-all">
              <Ticket className="w-5 h-5 text-primary" />
            </div>
            <span className="font-bebas text-2xl tracking-[0.2em] text-text-primary">TURNTUP</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            <Link to="/" className={`px-4 py-2 rounded-lg text-sm transition-all ${isActive('/') ? 'text-accent font-medium' : 'text-text-muted hover:text-text-primary hover:bg-white/5'}`}>Home</Link>
            <Link to="/browse" className={`px-4 py-2 rounded-lg text-sm transition-all ${isActive('/browse') ? 'text-accent font-medium' : 'text-text-muted hover:text-text-primary hover:bg-white/5'}`}>Browse</Link>
            {user && !isAdmin && (
              <Link to="/my-tickets" className={`px-4 py-2 rounded-lg text-sm transition-all ${isActive('/my-tickets') ? 'text-accent font-medium' : 'text-text-muted hover:text-text-primary hover:bg-white/5'}`}>My Tickets</Link>
            )}
            {isAdmin && (
              <Link to="/admin/dashboard" className={`px-4 py-2 rounded-lg text-sm transition-all flex items-center gap-1.5 ${location.pathname.startsWith('/admin') ? 'text-accent font-medium' : 'text-text-muted hover:text-text-primary hover:bg-white/5'}`}>
                <LayoutDashboard className="w-3.5 h-3.5" /> Admin
              </Link>
            )}

            <div className="w-px h-6 bg-border-base mx-2" />

            {user ? (
              <div className="relative">
                <button onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-text-muted hover:text-text-primary hover:bg-white/5 transition-all">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-accent/30 to-accent/10 border border-accent/20 flex items-center justify-center">
                    <User className="w-3.5 h-3.5 text-accent" />
                  </div>
                  <span className="max-w-[100px] truncate">{user.name?.split(' ')[0]}</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
                </button>
                {showDropdown && (
                  <>
                    <div className="fixed inset-0" onClick={() => setShowDropdown(false)} />
                    <div className="absolute right-0 mt-1 w-48 bg-surface border border-border-base rounded-xl shadow-2xl py-1 animate-slide-down z-50">
                      <Link to="/profile" onClick={() => setShowDropdown(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-text-muted hover:bg-surface-2 hover:text-text-primary transition">
                        <User className="w-4 h-4" /> Profile
                      </Link>
                      <Link to="/my-tickets" onClick={() => setShowDropdown(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-text-muted hover:bg-surface-2 hover:text-text-primary transition">
                        <Ticket className="w-4 h-4" /> My Tickets
                      </Link>
                      <div className="border-t border-border-base my-1" />
                      <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition text-left">
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Link to="/login" className="bg-accent text-primary px-5 py-2 rounded-lg text-sm font-semibold hover:bg-accent-dim hover:shadow-lg hover:shadow-accent/20 transition-all">
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile toggle */}
          <button className="md:hidden text-text-primary" onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        {isOpen && (
          <div className="md:hidden py-4 border-t border-white/5 animate-slide-down">
            <div className="flex flex-col gap-1">
              <Link to="/" onClick={() => setIsOpen(false)} className="px-3 py-2.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-white/5 transition">Home</Link>
              <Link to="/browse" onClick={() => setIsOpen(false)} className="px-3 py-2.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-white/5 transition">Browse</Link>
              {user && !isAdmin && (
                <Link to="/my-tickets" onClick={() => setIsOpen(false)} className="px-3 py-2.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-white/5 transition">My Tickets</Link>
              )}
              {isAdmin && (
                <Link to="/admin/dashboard" onClick={() => setIsOpen(false)} className="px-3 py-2.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-white/5 transition">Admin Panel</Link>
              )}
              <div className="border-t border-white/5 my-2" />
              {user ? (
                <>
                  <Link to="/profile" onClick={() => setIsOpen(false)} className="px-3 py-2.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-white/5 transition">Profile</Link>
                  <button onClick={handleLogout} className="text-left px-3 py-2.5 rounded-lg text-red-400 hover:bg-red-500/10 transition">Sign Out</button>
                </>
              ) : (
                <Link to="/login" onClick={() => setIsOpen(false)} className="bg-accent text-primary px-5 py-2.5 rounded-lg text-sm font-semibold text-center mt-1">Sign In</Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
