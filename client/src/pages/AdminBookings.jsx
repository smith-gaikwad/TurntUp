import { useState, useEffect } from 'react';
import { getAdminBookings } from '../api/admin';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { formatPrice } from '../utils/formatPrice';
import { formatDateShort } from '../utils/formatDate';
import { exportToCSV } from '../utils/csvExport';
import { Search, Download, ChevronLeft, ChevronRight } from 'lucide-react';

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const fetchBookings = () => {
    setLoading(true);
    const params = { page, limit: 20 };
    if (search) params.search = search;
    if (status) params.status = status;
    getAdminBookings(params).then(({ data }) => {
      setBookings(data.data.bookings || []);
      setTotalPages(data.data.totalPages || 1);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { const t = setTimeout(fetchBookings, 300); return () => clearTimeout(t); }, [page, search, status]);

  const handleExport = () => {
    const csv = bookings.map(b => ({
      'Booking Ref': b.booking_ref, Customer: b.customer_name, Email: b.customer_email,
      Concert: b.artist_name, Section: b.tier_name, Qty: b.quantity,
      Total: b.total_amount, Status: b.booking_status, Date: b.booked_at
    }));
    exportToCSV(csv, 'turntup_bookings.csv');
  };

  const statusColors = { confirmed: 'bg-success/15 text-success', cancelled: 'bg-danger/15 text-danger', used: 'bg-surface-3 text-text-muted' };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-bebas text-3xl tracking-wider">Bookings</h1>
        <button onClick={handleExport} className="px-4 py-2 rounded-xl bg-surface-2 border border-border-base text-text-muted text-sm flex items-center gap-2 hover:bg-surface-3 transition">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-dim" />
          <input type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search booking ref or email..."
            className="w-full pl-10 pr-4 py-2 bg-surface-2 border border-border-base rounded-lg text-sm text-text-primary placeholder:text-text-dim focus:border-accent/50 transition" />
        </div>
        <select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}
          className="bg-surface-2 border border-border-base rounded-lg px-3 py-2 text-sm text-text-primary">
          <option value="">All Status</option>
          <option value="confirmed">Confirmed</option>
          <option value="cancelled">Cancelled</option>
          <option value="used">Used</option>
        </select>
      </div>

      {loading ? <LoadingSpinner /> : bookings.length === 0 ? <EmptyState title="No bookings found" /> : (
        <>
          <div className="bg-surface rounded-xl border border-border-base overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border-base text-text-muted text-xs uppercase tracking-wider">
                  <th className="text-left p-3">Ref</th><th className="text-left p-3">Customer</th>
                  <th className="text-left p-3">Concert</th><th className="text-left p-3">Section</th>
                  <th className="text-right p-3">Qty</th><th className="text-right p-3">Total</th>
                  <th className="text-left p-3">Status</th><th className="text-left p-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map(b => (
                  <tr key={b.booking_id} className="border-b border-border-base hover:bg-surface-2 transition">
                    <td className="p-3 font-mono text-accent text-xs">{b.booking_ref}</td>
                    <td className="p-3"><p className="text-sm">{b.customer_name}</p><p className="text-xs text-text-dim">{b.customer_email}</p></td>
                    <td className="p-3 text-text-muted">{b.artist_name}</td>
                    <td className="p-3 text-text-muted">{b.tier_name}</td>
                    <td className="p-3 text-right">{b.quantity}</td>
                    <td className="p-3 text-right">{formatPrice(b.total_amount)}</td>
                    <td className="p-3"><span className={`px-2 py-0.5 rounded-full text-xs ${statusColors[b.booking_status]}`}>{b.booking_status}</span></td>
                    <td className="p-3 text-text-dim text-xs">{formatDateShort(b.booked_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between mt-4">
            <p className="text-xs text-text-dim">Page {page} of {totalPages}</p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}
                className="px-3 py-1.5 rounded-lg bg-surface-2 border border-border-base text-text-muted text-sm disabled:opacity-30 hover:bg-surface-3 transition">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages}
                className="px-3 py-1.5 rounded-lg bg-surface-2 border border-border-base text-text-muted text-sm disabled:opacity-30 hover:bg-surface-3 transition">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
