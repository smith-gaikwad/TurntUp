import { useNavigate } from 'react-router-dom';
import { MapPin, Calendar, Clock, ArrowRight } from 'lucide-react';
import { formatPrice } from '../utils/formatPrice';
import { formatDateShort, formatTime } from '../utils/formatDate';

export default function BookingCard({ booking, onCancel }) {
  const navigate = useNavigate();
  const { concert, tier } = booking;
  const accent = concert.accent_color || '#F5E642';
  const statusColors = {
    confirmed: { bg: 'bg-success/15', text: 'text-success', border: 'border-success/20' },
    cancelled: { bg: 'bg-danger/15', text: 'text-danger', border: 'border-danger/20' },
    used: { bg: 'bg-surface-3', text: 'text-text-muted', border: 'border-border-base' }
  };
  const status = statusColors[booking.booking_status] || statusColors.used;
  const canCancel = booking.booking_status === 'confirmed' && new Date(concert.concert_date) > new Date(Date.now() + 2 * 86400000);

  return (
    <div className="group bg-surface rounded-xl border border-border-base overflow-hidden hover:border-surface-3 transition-all duration-300 hover:shadow-lg hover:shadow-black/20">
      <div className="flex">
        {/* Poster thumbnail */}
        <div className="w-24 sm:w-32 flex-shrink-0 relative overflow-hidden">
          <img
            src={concert.banner_url || '/posters/1.png'}
            alt={concert.artist_name}
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-surface/30" />
          {/* Accent line at left */}
          <div className="absolute left-0 top-0 bottom-0 w-1" style={{ background: accent }} />
        </div>

        {/* Content */}
        <div className="flex-1 p-4 sm:p-5 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <h3 className="font-bebas text-xl tracking-wider truncate">{concert.artist_name}</h3>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium uppercase border flex-shrink-0 ${status.bg} ${status.text} ${status.border}`}>
                  {booking.booking_status}
                </span>
              </div>
              {concert.tour_name && <p className="text-text-dim text-xs truncate">{concert.tour_name}</p>}
              <div className="flex flex-wrap gap-3 mt-2 text-xs text-text-muted">
                <span className="flex items-center gap-1"><MapPin className="w-3 h-3 flex-shrink-0" /><span className="truncate">{concert.venue}</span></span>
                <span className="flex items-center gap-1"><Calendar className="w-3 h-3 flex-shrink-0" />{formatDateShort(concert.concert_date)}</span>
                <span className="flex items-center gap-1"><Clock className="w-3 h-3 flex-shrink-0" />{formatTime(concert.concert_time)}</span>
              </div>
              <div className="flex items-center gap-3 mt-2 text-xs">
                <span className="text-text-muted bg-surface-2 px-2 py-0.5 rounded">{tier.tier_name} × {booking.quantity}</span>
                <span className="font-mono text-text-dim bg-surface-2 px-2 py-0.5 rounded">{booking.booking_ref}</span>
              </div>
            </div>

            <div className="flex-shrink-0 text-right">
              <span className="text-lg font-bold" style={{ color: accent }}>{formatPrice(booking.total_amount)}</span>
            </div>
          </div>

          <div className="flex gap-2 mt-3 pt-3 border-t border-border-base">
            <button onClick={() => navigate(`/booking/${booking.booking_ref}`)}
              className="text-xs px-4 py-2 rounded-lg bg-surface-2 text-text-muted hover:text-text-primary hover:bg-surface-3 transition-all flex items-center gap-1.5 group/btn">
              View Ticket <ArrowRight className="w-3 h-3 group-hover/btn:translate-x-0.5 transition-transform" />
            </button>
            {canCancel && (
              <button onClick={() => onCancel(booking.booking_ref)}
                className="text-xs px-4 py-2 rounded-lg bg-danger/10 text-danger hover:bg-danger/20 transition-colors">
                Cancel
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
