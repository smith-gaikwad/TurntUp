import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, Music, Ticket, Users } from 'lucide-react';

const NAV_ITEMS = [
  { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/admin/concerts', label: 'Concerts', icon: Music },
  { path: '/admin/bookings', label: 'Bookings', icon: Ticket },
  { path: '/admin/customers', label: 'Customers', icon: Users }
];

export default function AdminLayout() {
  const location = useLocation();

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      {/* Sidebar */}
      <aside className="hidden md:flex w-56 flex-shrink-0 bg-surface border-r border-border-base flex-col">
        <div className="p-4 border-b border-border-base">
          <h2 className="font-bebas text-lg tracking-wider text-accent">Admin Panel</h2>
        </div>
        <nav className="p-2 flex-1">
          {NAV_ITEMS.map(item => (
            <NavLink key={item.path} to={item.path}
              className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm mb-1 transition-colors ${isActive ? 'bg-accent/10 text-accent' : 'text-text-muted hover:bg-surface-2 hover:text-text-primary'}`}>
              <item.icon className="w-4 h-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Mobile nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-surface border-t border-border-base z-40 flex">
        {NAV_ITEMS.map(item => (
          <NavLink key={item.path} to={item.path}
            className={({ isActive }) => `flex-1 flex flex-col items-center py-2 text-[10px] transition-colors ${isActive ? 'text-accent' : 'text-text-muted'}`}>
            <item.icon className="w-5 h-5 mb-0.5" />
            {item.label}
          </NavLink>
        ))}
      </div>

      {/* Content */}
      <main className="flex-1 p-4 sm:p-6 overflow-auto pb-20 md:pb-6">
        <Outlet />
      </main>
    </div>
  );
}
