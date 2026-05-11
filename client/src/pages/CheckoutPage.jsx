import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useToast } from '../contexts/ToastContext';
import { createBooking } from '../api/bookings';
import StepIndicator from '../components/StepIndicator';
import { formatPrice, formatPriceDecimal } from '../utils/formatPrice';
import { formatDate, formatTime } from '../utils/formatDate';
import { MapPin, Calendar, CreditCard, Smartphone, Building, ArrowLeft, Loader2 } from 'lucide-react';

const STEPS = ['Review', 'Contact', 'Payment'];

export default function CheckoutPage() {
  const { user } = useAuth();
  const { concert, tier, quantity, subtotal, convenienceFee, total, clearCart } = useCart();
  const { success, error } = useToast();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [paying, setPaying] = useState(false);
  const [contact, setContact] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '' });
  const [payMethod, setPayMethod] = useState('card');

  if (!concert || !tier) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <p className="text-text-muted">No items in cart.</p>
        <button onClick={() => navigate('/browse')} className="mt-4 px-6 py-2 bg-accent text-primary rounded-xl text-sm font-semibold hover:bg-accent-dim transition">Browse Concerts</button>
      </div>
    );
  }

  const handlePay = async () => {
    setPaying(true);
    // Simulate payment delay
    await new Promise(r => setTimeout(r, 2000));
    try {
      const { data } = await createBooking({
        concert_id: concert.concert_id,
        tier_id: tier.tier_id,
        quantity,
        payment_method: payMethod
      });
      success('Booking confirmed!');
      clearCart();
      navigate(`/booking/${data.data.booking.booking_ref}`);
    } catch (err) {
      error(err.response?.data?.message || 'Booking failed');
      setPaying(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <button onClick={() => step > 0 ? setStep(s => s - 1) : navigate(-1)} className="flex items-center gap-1 text-text-muted text-sm mb-6 hover:text-text-primary transition group">
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back
      </button>

      <StepIndicator steps={STEPS} currentStep={step} />

      <div className="mt-8">
        {/* STEP 0 — Review */}
        {step === 0 && (
          <div className="animate-fade-in space-y-4">
            <h2 className="font-bebas text-2xl tracking-wider">Review Your Order</h2>
            <div className="bg-surface rounded-xl border border-border-base overflow-hidden">
              <div className="flex items-stretch">
                <div className="w-1.5 flex-shrink-0" style={{ background: concert.accent_color || '#F5E642' }} />
                <div className="p-5 flex flex-col sm:flex-row gap-5 items-start w-full">
                  <div className="w-24 sm:w-32 rounded-lg overflow-hidden aspect-[3/4] flex-shrink-0 relative">
                    <img src={concert.banner_url || '/posters/1.png'} alt={concert.artist_name} className="absolute inset-0 w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bebas text-2xl tracking-wider" style={{ color: concert.accent_color || '#F5E642' }}>{concert.artist_name}</h3>
                    {concert.tour_name && <p className="text-text-muted text-sm mt-0.5">{concert.tour_name}</p>}
                    <div className="flex flex-wrap gap-3 mt-3 text-xs text-text-muted">
                      <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 flex-shrink-0" />{concert.venue}, {concert.city}</span>
                      <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 flex-shrink-0" />{formatDate(concert.concert_date)} · {formatTime(concert.concert_time)}</span>
                    </div>
                    <div className="mt-4 inline-flex items-center gap-2 bg-surface-2 px-3 py-1.5 rounded-lg border border-border-base">
                      <span className="text-sm font-medium">{tier.tier_name}</span>
                      <span className="text-text-dim text-xs">×</span>
                      <span className="text-sm font-bold text-accent">{quantity}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-surface rounded-xl border border-border-base p-5 space-y-3">
              <div className="flex justify-between text-sm text-text-muted"><span>{formatPrice(tier.price)} × {quantity}</span><span>{formatPriceDecimal(subtotal)}</span></div>
              <div className="flex justify-between text-sm text-text-muted"><span>Convenience fee (5%)</span><span>{formatPriceDecimal(convenienceFee)}</span></div>
              <div className="flex justify-between text-lg font-bold pt-3 border-t border-border-base">
                <span>Grand Total</span><span className="text-accent">{formatPriceDecimal(total)}</span>
              </div>
            </div>
            <button onClick={() => setStep(1)} className="w-full py-3.5 rounded-xl bg-accent text-primary font-bold text-sm hover:bg-accent-dim hover:scale-[1.01] transition-all duration-300 shadow-lg shadow-accent/10">Continue</button>
          </div>
        )}

        {/* STEP 1 — Contact */}
        {step === 1 && (
          <div className="animate-fade-in space-y-4">
            <h2 className="font-bebas text-2xl tracking-wider">Contact Details</h2>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-text-muted block mb-1.5 font-medium">Full Name *</label>
                <input type="text" value={contact.name} onChange={e => setContact(c => ({ ...c, name: e.target.value }))} required
                  className="w-full px-4 py-3 bg-surface border border-border-base rounded-xl text-sm text-text-primary focus:border-accent/50 focus:shadow-lg focus:shadow-accent/5 transition-all" />
              </div>
              <div>
                <label className="text-xs text-text-muted block mb-1.5 font-medium">Email *</label>
                <input type="email" value={contact.email} onChange={e => setContact(c => ({ ...c, email: e.target.value }))} required
                  className="w-full px-4 py-3 bg-surface border border-border-base rounded-xl text-sm text-text-primary focus:border-accent/50 focus:shadow-lg focus:shadow-accent/5 transition-all" />
              </div>
              <div>
                <label className="text-xs text-text-muted block mb-1.5 font-medium">Phone</label>
                <input type="tel" value={contact.phone} onChange={e => setContact(c => ({ ...c, phone: e.target.value }))}
                  className="w-full px-4 py-3 bg-surface border border-border-base rounded-xl text-sm text-text-primary focus:border-accent/50 focus:shadow-lg focus:shadow-accent/5 transition-all" />
              </div>
            </div>
            <button onClick={() => setStep(2)} className="w-full py-3.5 rounded-xl bg-accent text-primary font-bold text-sm hover:bg-accent-dim hover:scale-[1.01] transition-all duration-300 shadow-lg shadow-accent/10">Continue to Payment</button>
          </div>
        )}

        {/* STEP 2 — Payment */}
        {step === 2 && (
          <div className="animate-fade-in space-y-4">
            <h2 className="font-bebas text-2xl tracking-wider">Payment</h2>
            {/* Tabs */}
            <div className="flex bg-surface-2 rounded-xl p-1 border border-border-base">
              {[{ id: 'card', icon: CreditCard, label: 'Card' }, { id: 'upi', icon: Smartphone, label: 'UPI' }, { id: 'netbanking', icon: Building, label: 'Net Banking' }].map(m => (
                <button key={m.id} onClick={() => setPayMethod(m.id)}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-all duration-300 ${payMethod === m.id ? 'bg-accent text-primary shadow-md shadow-accent/10' : 'text-text-muted hover:text-text-primary'}`}>
                  <m.icon className="w-4 h-4" /> {m.label}
                </button>
              ))}
            </div>

            <div className="bg-surface rounded-xl border border-border-base p-5">
              {payMethod === 'card' && (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-text-muted block mb-1.5 font-medium">Card Number</label>
                    <input type="text" placeholder="4111 1111 1111 1111" maxLength={19}
                      className="w-full px-4 py-3 bg-surface border border-border-base rounded-xl text-sm text-text-primary font-mono focus:border-accent/50 focus:shadow-lg focus:shadow-accent/5 transition-all" />
                  </div>
                  <div>
                    <label className="text-xs text-text-muted block mb-1.5 font-medium">Name on Card</label>
                    <input type="text" placeholder="JOHN DOE"
                      className="w-full px-4 py-3 bg-surface border border-border-base rounded-xl text-sm text-text-primary focus:border-accent/50 focus:shadow-lg focus:shadow-accent/5 transition-all" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-text-muted block mb-1.5 font-medium">Expiry</label>
                      <input type="text" placeholder="MM/YY" maxLength={5}
                        className="w-full px-4 py-3 bg-surface border border-border-base rounded-xl text-sm text-text-primary font-mono focus:border-accent/50 focus:shadow-lg focus:shadow-accent/5 transition-all" />
                    </div>
                    <div>
                      <label className="text-xs text-text-muted block mb-1.5 font-medium">CVV</label>
                      <input type="password" placeholder="•••" maxLength={3}
                        className="w-full px-4 py-3 bg-surface border border-border-base rounded-xl text-sm text-text-primary font-mono focus:border-accent/50 focus:shadow-lg focus:shadow-accent/5 transition-all" />
                    </div>
                  </div>
                  <div className="p-3 bg-surface-2 rounded-lg text-xs text-text-dim flex items-center gap-2 border border-border-base">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0" />
                    Test card: 4111 1111 1111 1111 · Any future date · Any 3-digit CVV
                  </div>
                </div>
              )}
              {payMethod === 'upi' && (
                <div>
                  <label className="text-xs text-text-muted block mb-1.5 font-medium">UPI ID</label>
                  <input type="text" placeholder="yourname@upi"
                    className="w-full px-4 py-3 bg-surface border border-border-base rounded-xl text-sm text-text-primary focus:border-accent/50 focus:shadow-lg focus:shadow-accent/5 transition-all" />
                </div>
              )}
              {payMethod === 'netbanking' && (
                <div>
                  <label className="text-xs text-text-muted block mb-1.5 font-medium">Select Bank</label>
                  <select className="w-full px-4 py-3 bg-surface border border-border-base rounded-xl text-sm text-text-primary focus:border-accent/50 focus:shadow-lg focus:shadow-accent/5 transition-all">
                    <option>SBI</option><option>HDFC</option><option>ICICI</option><option>Axis</option><option>Kotak</option>
                  </select>
                </div>
              )}
            </div>

            <button onClick={handlePay} disabled={paying}
              className="w-full py-3.5 rounded-xl bg-accent text-primary font-bold text-sm hover:bg-accent-dim hover:scale-[1.01] transition-all duration-300 shadow-lg shadow-accent/15 flex items-center justify-center gap-2 disabled:opacity-60">
              {paying ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</> : `Pay ${formatPriceDecimal(total)}`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
