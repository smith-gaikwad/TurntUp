import { useState, useEffect } from 'react';
import { getStats } from '../api/admin';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatPrice } from '../utils/formatPrice';
import { Music, Ticket, DollarSign, Users, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const COLORS = ['#F5E642', '#8B00FF', '#0077FF', '#FF6B00', '#00CFFF'];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStats().then(({ data }) => { setStats(data.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!stats) return <div className="text-text-muted">Failed to load stats</div>;

  return (
    <div>
      <h1 className="font-bebas text-3xl tracking-wider mb-6">Dashboard</h1>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Music} label="Total Concerts" value={stats.total_concerts} sub={`${stats.active_concerts} active`} color="#8B00FF" />
        <StatCard icon={Ticket} label="Active Bookings" value={stats.confirmed_bookings} sub={`${stats.cancelled_bookings} cancelled`} color="#0077FF" />
        <StatCard icon={DollarSign} label="Total Revenue" value={formatPrice(stats.total_revenue)} sub={`${formatPrice(stats.revenue_this_month)} this month`} color="#3CC87A" />
        <StatCard icon={Users} label="Customers" value={stats.total_customers} sub={`${stats.bookings_this_month} bookings this month`} color="#FF6B00" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue chart */}
        <div className="bg-surface rounded-xl border border-border-base p-5">
          <h3 className="font-bebas text-lg tracking-wider mb-4 flex items-center gap-2"><TrendingUp className="w-4 h-4 text-accent" /> Revenue by Concert</h3>
          {stats.revenue_by_concert?.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={stats.revenue_by_concert}>
                <XAxis dataKey="concert_name" tick={{ fill: '#888', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#888', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: '#0e0e10', border: '1px solid #252528', borderRadius: '8px', color: '#F0F0F0', fontSize: '12px' }}
                  formatter={(v) => [formatPrice(v), 'Revenue']} />
                <Bar dataKey="revenue" radius={[6, 6, 0, 0]}>
                  {stats.revenue_by_concert.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-text-dim text-sm py-8 text-center">No revenue data yet</p>}
        </div>

        {/* Top concert */}
        <div className="bg-surface rounded-xl border border-border-base p-5">
          <h3 className="font-bebas text-lg tracking-wider mb-4">Top Concerts</h3>
          <div className="space-y-3">
            {stats.revenue_by_concert?.map((c, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-border-base last:border-0">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: COLORS[i % COLORS.length] + '20', color: COLORS[i % COLORS.length] }}>
                    {i + 1}
                  </span>
                  <span className="text-sm">{c.concert_name}</span>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">{formatPrice(c.revenue)}</p>
                  <p className="text-xs text-text-muted">{c.bookings} bookings</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
