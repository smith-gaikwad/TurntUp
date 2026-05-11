import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getBooking } from '../api/bookings';
import LoadingSpinner from '../components/LoadingSpinner';
import { generateQR } from '../utils/generateQR';
import { formatPrice } from '../utils/formatPrice';
import { formatDateShort, formatTime } from '../utils/formatDate';
import { CheckCircle, Download, Ticket, Printer } from 'lucide-react';

export default function ETicketPage() {
  const { bookingRef } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAnim, setShowAnim] = useState(true);

  useEffect(() => {
    getBooking(bookingRef).then(({ data }) => {
      setBooking(data.data.booking);
      setLoading(false);
      setTimeout(() => setShowAnim(false), 2000);
    }).catch(() => setLoading(false));
  }, [bookingRef]);

  if (loading) return <LoadingSpinner fullPage />;
  if (!booking) return <div className="text-center py-20 text-text-muted">Booking not found</div>;

  const { concert, tier, customer } = booking;
  const qr = generateQR(booking.booking_ref);
  const accent = concert.accent_color || '#F5E642';

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      {/* Success animation */}
      {showAnim && (
        <div className="fixed inset-0 z-50 bg-primary/95 flex items-center justify-center backdrop-blur-sm">
          <div className="text-center animate-scale-in">
            <div className="w-24 h-24 rounded-full bg-success/20 flex items-center justify-center mx-auto mb-5 shadow-[0_0_40px_rgba(60,200,122,0.3)]">
              <CheckCircle className="w-14 h-14 text-success" />
            </div>
            <h2 className="font-bebas text-4xl tracking-wider text-success">Booking Confirmed!</h2>
            <p className="text-white/60 text-sm mt-2">Your tickets are ready</p>
          </div>
        </div>
      )}

      {/* Ticket card */}
      <div className="ticket-card bg-surface rounded-2xl overflow-hidden border border-border-base shadow-2xl relative">
        {/* Top color band */}
        <div className="h-2 w-full absolute top-0 left-0 z-20" style={{ background: `linear-gradient(90deg, ${accent}, ${accent}88)` }} />

        {/* Concert Banner Area */}
        <div className="relative h-48 w-full">
           <img src={concert.banner_url || '/posters/1.png'} alt={concert.artist_name} className="w-full h-full object-cover" />
           <div className="absolute inset-0 bg-gradient-to-t from-surface to-transparent opacity-90" />
           <div className="absolute inset-0 bg-gradient-to-r from-surface/50 to-transparent" />
        </div>

        <div className="p-6 pt-0 relative z-10 -mt-10">
          {/* Artist */}
          <div className="text-center mb-6">
            <h1 className="font-bebas text-5xl tracking-wider drop-shadow-2xl" style={{ color: accent }}>{concert.artist_name}</h1>
            {concert.tour_name && <p className="text-white/70 text-sm mt-1">{concert.tour_name}</p>}
            {concert.genre && (
              <span className="inline-block text-[11px] px-3 py-1 rounded-full bg-white/10 text-white/80 mt-3 border border-white/10 backdrop-blur-md uppercase tracking-wider">{concert.genre}</span>
            )}
          </div>

          {/* Details grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 mt-6 bg-surface-2/50 rounded-xl p-5 border border-border-base">
            {[
              { label: 'Date', value: formatDateShort(concert.concert_date) },
              { label: 'Time', value: formatTime(concert.concert_time) },
              { label: 'Venue', value: `${concert.venue}, ${concert.city}` },
              { label: 'Section', value: tier.tier_name },
              { label: 'Tickets', value: booking.quantity },
              { label: 'Total Paid', value: formatPrice(booking.total_amount), accent: true }
            ].map((item, i) => (
              <div key={i} className="text-center">
                <p className="text-[10px] text-text-dim uppercase tracking-wider mb-1">{item.label}</p>
                <p className={`text-sm font-semibold ${item.accent ? 'text-accent' : 'text-text-primary'}`}>{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Perforation */}
        <div className="ticket-perforation mx-6 my-2" />

        {/* Bottom section */}
        <div className="p-6 pt-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] text-text-dim uppercase tracking-wider">Booking Reference</p>
              <p className="font-mono text-3xl font-bold mt-1 tracking-wider" style={{ color: accent }}>{booking.booking_ref}</p>
              <div className="mt-4">
                <p className="text-sm font-medium text-text-primary">{customer?.name || ''}</p>
                <p className="text-xs text-text-dim">{customer?.email || ''}</p>
              </div>
            </div>

            {/* QR Grid */}
            <div className="flex-shrink-0 bg-white/5 p-2 rounded-xl border border-white/10">
              <div className="grid grid-cols-7 gap-[2px] w-[80px]">
                {qr.flatMap((row, r) => row.map((cell, c) => (
                  <div key={`${r}-${c}`} className="aspect-square rounded-[1px]"
                    style={{ background: cell ? accent : 'transparent' }} />
                )))}
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-border-base pt-4 flex items-center justify-center gap-2">
            <CheckCircle className="w-4 h-4 text-success" />
            <p className="text-[10px] text-text-muted uppercase tracking-wider">
              This is your entry pass. Present at the venue.
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-4 mt-8 no-print">
        <button onClick={() => window.print()}
          className="flex-1 py-3.5 rounded-xl bg-surface-2 border border-border-base text-text-muted text-sm font-medium flex items-center justify-center gap-2 hover:bg-surface-3 hover:text-text-primary transition-all">
          <Printer className="w-4 h-4" /> Download Ticket
        </button>
        <button onClick={() => navigate('/my-tickets')}
          className="flex-1 py-3.5 rounded-xl bg-accent text-primary text-sm font-bold flex items-center justify-center gap-2 hover:bg-accent-dim hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-accent/20">
          <Ticket className="w-4 h-4" /> My Tickets
        </button>
      </div>
    </div>
  );
}
