import { useState, useEffect } from 'react';
import { getMyBookings, cancelBooking } from '../api/bookings';
import { useToast } from '../contexts/ToastContext';
import BookingCard from '../components/BookingCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import { Ticket, TicketX, Clock } from 'lucide-react';

export default function MyTicketsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [cancelRef, setCancelRef] = useState(null);
  const { success, error } = useToast();

  const fetchBookings = () => {
    setLoading(true);
    getMyBookings().then(({ data }) => {
      setBookings(data.data.bookings || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(fetchBookings, []);

  const now = new Date();
  const filtered = bookings.filter(b => {
    const concertDate = new Date(b.concert.concert_date);
    if (activeTab === 'upcoming') return b.booking_status === 'confirmed' && concertDate >= now;
    if (activeTab === 'past') return b.booking_status === 'used' || (b.booking_status === 'confirmed' && concertDate < now);
    return b.booking_status === 'cancelled';
  });

  const handleCancel = async () => {
    if (!cancelRef) return;
    try {
      await cancelBooking(cancelRef);
      success('Booking cancelled successfully');
      setCancelRef(null);
      fetchBookings();
    } catch (err) {
      error(err.response?.data?.message || 'Cancellation failed');
      setCancelRef(null);
    }
  };

  const tabs = [
    { id: 'upcoming', label: 'Upcoming', icon: Ticket },
    { id: 'past', label: 'Past', icon: Clock },
    { id: 'cancelled', label: 'Cancelled', icon: TicketX }
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="font-bebas text-4xl tracking-wider mb-6">My Tickets</h1>

      {/* Tabs */}
      <div className="flex gap-1 bg-surface-2 rounded-lg p-1 mb-6 border border-border-base">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            className={`flex-1 py-2 rounded-md text-sm font-medium flex items-center justify-center gap-1.5 transition ${activeTab === t.id ? 'bg-accent text-primary' : 'text-text-muted hover:text-text-primary'}`}>
            <t.icon className="w-4 h-4" /> {t.label}
          </button>
        ))}
      </div>

      {loading ? <LoadingSpinner /> : filtered.length === 0 ? (
        <EmptyState title={`No ${activeTab} tickets`} message={activeTab === 'upcoming' ? "Browse concerts and book your first ticket!" : `No ${activeTab} bookings found.`} />
      ) : (
        <div className="space-y-3 stagger-children">
          {filtered.map(b => (
            <div key={b.booking_id} className="animate-fade-in opacity-0">
              <BookingCard booking={b} onCancel={(ref) => setCancelRef(ref)} />
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={!!cancelRef} onClose={() => setCancelRef(null)} title="Cancel Booking" onConfirm={handleCancel} confirmText="Yes, Cancel" confirmStyle="danger">
        <p>This will cancel your booking and initiate a full refund. This action cannot be undone.</p>
      </Modal>
    </div>
  );
}
