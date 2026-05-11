import { Link } from 'react-router-dom';
import { Ticket, Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-border-base bg-surface mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 group mb-4">
              <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
                <Ticket className="w-5 h-5 text-primary" />
              </div>
              <span className="font-bebas text-2xl tracking-[0.2em] text-text-primary">TURNTUP</span>
            </Link>
            <p className="text-text-dim text-sm leading-relaxed max-w-xs">
              India's premium concert ticketing platform. Experience live music like never before.
            </p>
            <div className="flex gap-3 mt-5">
              {['IG', 'TW', 'YT'].map((label, i) => (
                <a key={i} href="#" className="w-9 h-9 rounded-lg bg-surface-2 border border-border-base flex items-center justify-center text-xs font-bold text-text-dim hover:text-accent hover:border-accent/30 transition-all">
                  {label}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bebas text-sm tracking-wider text-text-muted mb-4 uppercase">Explore</h4>
            <ul className="space-y-2.5">
              {[
                { label: 'Browse Concerts', path: '/browse' },
                { label: 'My Tickets', path: '/my-tickets' },
                { label: 'Profile', path: '/profile' },
              ].map(link => (
                <li key={link.path}>
                  <Link to={link.path} className="text-sm text-text-dim hover:text-text-primary transition-colors">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-bebas text-sm tracking-wider text-text-muted mb-4 uppercase">Legal</h4>
            <ul className="space-y-2.5">
              {['Terms of Service', 'Privacy Policy', 'Refund Policy', 'Cookie Policy'].map(item => (
                <li key={item}>
                  <span className="text-sm text-text-dim hover:text-text-primary transition-colors cursor-pointer">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-bebas text-sm tracking-wider text-text-muted mb-4 uppercase">Contact</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-sm text-text-dim">
                <Mail className="w-3.5 h-3.5 flex-shrink-0" /> support@turntup.in
              </li>
              <li className="flex items-center gap-2 text-sm text-text-dim">
                <Phone className="w-3.5 h-3.5 flex-shrink-0" /> +91 98765 43210
              </li>
              <li className="flex items-start gap-2 text-sm text-text-dim">
                <MapPin className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" /> Mumbai, Maharashtra, India
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-border-base pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-text-dim text-xs">© 2025 TurntUp. All rights reserved.</p>
          <div className="flex items-center gap-4 text-text-dim text-xs">
            <span>Built with ❤️ for live music</span>
            <span className="w-1 h-1 rounded-full bg-text-dim" />
            <span>v1.0.0</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
