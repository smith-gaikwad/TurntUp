import { useState, useEffect } from 'react';
import { getAdminConcerts, createConcert, updateConcertStatus } from '../api/admin';
import { useToast } from '../contexts/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import { formatPrice } from '../utils/formatPrice';
import { formatDateShort } from '../utils/formatDate';
import { Plus, X, Music } from 'lucide-react';

export default function AdminConcerts() {
  const [concerts, setConcerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [cancelId, setCancelId] = useState(null);
  const { success, error } = useToast();
  const [form, setForm] = useState({ artist_name: '', tour_name: '', venue: '', city: 'Mumbai', concert_date: '', concert_time: '19:00', genre: '', description: '', accent_color: '#F5E642',
    tiers: [{ name: 'VIP', price: '', total_seats: '' }, { name: 'Floor', price: '', total_seats: '' }, { name: 'Balcony', price: '', total_seats: '' }, { name: 'Gallery', price: '', total_seats: '' }]
  });

  const fetchConcerts = () => {
    setLoading(true);
    getAdminConcerts().then(({ data }) => { setConcerts(data.data.concerts || []); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(fetchConcerts, []);

  const handleCreate = async () => {
    try {
      const payload = { ...form, tiers: form.tiers.filter(t => t.price && t.total_seats) };
      await createConcert(payload);
      success('Concert created!');
      setShowForm(false);
      fetchConcerts();
    } catch (err) { error(err.response?.data?.message || 'Failed to create concert'); }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateConcertStatus(id, status);
      success(`Concert ${status}`);
      fetchConcerts();
      setCancelId(null);
    } catch (err) { error(err.response?.data?.message || 'Failed to update status'); }
  };

  const statusColors = { upcoming: 'bg-success/15 text-success', ongoing: 'bg-accent/15 text-accent', cancelled: 'bg-danger/15 text-danger', completed: 'bg-surface-3 text-text-muted' };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-bebas text-3xl tracking-wider">Concerts</h1>
        <button onClick={() => setShowForm(true)} className="px-4 py-2 rounded-xl bg-accent text-primary text-sm font-semibold flex items-center gap-2 hover:bg-accent-dim transition">
          <Plus className="w-4 h-4" /> Add Concert
        </button>
      </div>

      {/* Table */}
      <div className="bg-surface rounded-xl border border-border-base overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border-base text-text-muted text-xs uppercase tracking-wider">
              <th className="text-left p-4">Artist</th><th className="text-left p-4">Venue</th><th className="text-left p-4">Date</th>
              <th className="text-left p-4">Status</th><th className="text-right p-4">Bookings</th><th className="text-right p-4">Revenue</th>
              <th className="text-right p-4">Sold</th><th className="text-right p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {concerts.map(c => {
              const soldPct = c.total_capacity > 0 ? Math.round((c.total_sold / c.total_capacity) * 100) : 0;
              return (
                <tr key={c.concert_id} className="border-b border-border-base hover:bg-surface-2 transition">
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-8 rounded-full" style={{ background: c.accent_color }} />
                      <div><p className="font-medium">{c.artist_name}</p><p className="text-xs text-text-dim">{c.tour_name}</p></div>
                    </div>
                  </td>
                  <td className="p-4 text-text-muted">{c.venue}</td>
                  <td className="p-4 text-text-muted">{formatDateShort(c.concert_date)}</td>
                  <td className="p-4"><span className={`px-2 py-0.5 rounded-full text-xs ${statusColors[c.status]}`}>{c.status}</span></td>
                  <td className="p-4 text-right">{c.booking_count || 0}</td>
                  <td className="p-4 text-right">{formatPrice(c.revenue || 0)}</td>
                  <td className="p-4 text-right">{soldPct}%</td>
                  <td className="p-4 text-right">
                    {c.status === 'upcoming' && (
                      <div className="flex gap-1 justify-end">
                        <button onClick={() => setCancelId(c.concert_id)} className="text-xs px-2 py-1 rounded bg-danger/10 text-danger hover:bg-danger/20 transition">Cancel</button>
                        <button onClick={() => handleStatusChange(c.concert_id, 'completed')} className="text-xs px-2 py-1 rounded bg-surface-3 text-text-muted hover:text-text-primary transition">Complete</button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Create form slide-in */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/60" onClick={() => setShowForm(false)} />
          <div className="relative bg-surface w-full max-w-lg h-full overflow-y-auto border-l border-border-base animate-slide-right p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-bebas text-2xl tracking-wider">New Concert</h2>
              <button onClick={() => setShowForm(false)} className="text-text-muted hover:text-text-primary"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3">
              {[{ key: 'artist_name', label: 'Artist Name *' }, { key: 'tour_name', label: 'Tour Name' }, { key: 'venue', label: 'Venue *' }, { key: 'city', label: 'City *' }].map(f => (
                <div key={f.key}>
                  <label className="text-xs text-text-muted block mb-1">{f.label}</label>
                  <input value={form[f.key]} onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                    className="w-full px-3 py-2 bg-surface-2 border border-border-base rounded-lg text-sm text-text-primary focus:border-accent/50 transition" />
                </div>
              ))}
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs text-text-muted block mb-1">Date *</label>
                  <input type="date" value={form.concert_date} onChange={e => setForm(p => ({ ...p, concert_date: e.target.value }))}
                    className="w-full px-3 py-2 bg-surface-2 border border-border-base rounded-lg text-sm text-text-primary focus:border-accent/50 transition" /></div>
                <div><label className="text-xs text-text-muted block mb-1">Time *</label>
                  <input type="time" value={form.concert_time} onChange={e => setForm(p => ({ ...p, concert_time: e.target.value }))}
                    className="w-full px-3 py-2 bg-surface-2 border border-border-base rounded-lg text-sm text-text-primary focus:border-accent/50 transition" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs text-text-muted block mb-1">Genre</label>
                  <input value={form.genre} onChange={e => setForm(p => ({ ...p, genre: e.target.value }))}
                    className="w-full px-3 py-2 bg-surface-2 border border-border-base rounded-lg text-sm text-text-primary focus:border-accent/50 transition" /></div>
                <div><label className="text-xs text-text-muted block mb-1">Accent Color</label>
                  <input type="color" value={form.accent_color} onChange={e => setForm(p => ({ ...p, accent_color: e.target.value }))}
                    className="w-full h-10 bg-surface-2 border border-border-base rounded-lg cursor-pointer" /></div>
              </div>
              <div><label className="text-xs text-text-muted block mb-1">Description</label>
                <textarea rows={3} value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                  className="w-full px-3 py-2 bg-surface-2 border border-border-base rounded-lg text-sm text-text-primary focus:border-accent/50 transition resize-none" /></div>

              <h3 className="font-bebas text-lg tracking-wider mt-4">Ticket Tiers</h3>
              {form.tiers.map((tier, i) => (
                <div key={i} className="grid grid-cols-3 gap-2 items-end">
                  <div className="text-xs text-text-muted font-medium py-2">{tier.name}</div>
                  <div><label className="text-[10px] text-text-dim">Price ₹</label>
                    <input type="number" value={tier.price} onChange={e => { const t = [...form.tiers]; t[i].price = e.target.value; setForm(p => ({ ...p, tiers: t })); }}
                      className="w-full px-2 py-1.5 bg-surface-2 border border-border-base rounded-lg text-sm text-text-primary" /></div>
                  <div><label className="text-[10px] text-text-dim">Seats</label>
                    <input type="number" value={tier.total_seats} onChange={e => { const t = [...form.tiers]; t[i].total_seats = e.target.value; setForm(p => ({ ...p, tiers: t })); }}
                      className="w-full px-2 py-1.5 bg-surface-2 border border-border-base rounded-lg text-sm text-text-primary" /></div>
                </div>
              ))}

              <button onClick={handleCreate} className="w-full py-3 rounded-xl bg-accent text-primary font-semibold text-sm hover:bg-accent-dim transition mt-4">Create Concert</button>
            </div>
          </div>
        </div>
      )}

      <Modal isOpen={!!cancelId} onClose={() => setCancelId(null)} title="Cancel Concert"
        onConfirm={() => handleStatusChange(cancelId, 'cancelled')} confirmText="Yes, Cancel" confirmStyle="danger">
        <p>This will cancel the concert and refund all confirmed bookings. Are you sure?</p>
      </Modal>
    </div>
  );
}
