import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getConcert } from '../api/concerts';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import TierCard from '../components/TierCard';
import VenueMap from '../components/VenueMap';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatPrice, formatPriceDecimal } from '../utils/formatPrice';
import { formatDate, formatDateShort, formatTime } from '../utils/formatDate';
import { MapPin, Calendar, Clock, Ticket, Minus, Plus, ExternalLink, ArrowLeft, Music, Users, Share2, Heart, Info, Shield, Zap } from 'lucide-react';

export default function ConcertDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { setCart } = useCart();
  const [concert, setConcert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedTier, setSelectedTier] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    getConcert(id).then(({ data }) => {
      setConcert(data.data.concert);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (!concert) return <div className="text-center py-20 text-text-muted">Concert not found</div>;

  const maxQty = selectedTier ? Math.min(10, selectedTier.seats_available || (selectedTier.total_seats - selectedTier.seats_sold)) : 1;
  const subtotal = selectedTier ? parseFloat(selectedTier.price) * quantity : 0;
  const fee = Math.round(subtotal * 0.05 * 100) / 100;
  const total = subtotal + fee;
  const totalRemaining = concert.tiers?.reduce((s, t) => s + (t.seats_available || (t.total_seats - t.seats_sold)), 0) || 0;
  const totalCapacity = concert.tiers?.reduce((s, t) => s + t.total_seats, 0) || 1;
  const soldPct = Math.round(((totalCapacity - totalRemaining) / totalCapacity) * 100);
  const accent = concert.accent_color || '#F5E642';

  const handleProceed = () => {
    if (!selectedTier) return;
    setCart(concert, selectedTier, quantity);
    if (!user) { navigate(`/login?next=/checkout`); return; }
    navigate('/checkout');
  };

  return (
    <div>
      {/* ══════════ HERO BANNER ══════════ */}
      <section className="relative h-[50vh] min-h-[350px] max-h-[500px] -mt-16">
        <img src={concert.banner_url || '/posters/1.png'} alt={concert.artist_name}
          className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060608] via-[#060608]/60 to-black/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#060608]/80 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[#060608] to-transparent" />

        {/* Accent wash */}
        <div className="absolute inset-0 mix-blend-overlay" style={{ background: `radial-gradient(ellipse at 40% 70%, ${accent}15, transparent 60%)` }} />

        {/* Back button */}
        <div className="absolute top-20 left-4 sm:left-6 z-10">
          <button onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full backdrop-blur-md bg-white/10 border border-white/10 flex items-center justify-center text-white hover:bg-white/20 transition">
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>

        {/* Action buttons */}
        <div className="absolute top-20 right-4 sm:right-6 z-10 flex gap-2">
          <button onClick={() => setLiked(!liked)}
            className={`w-10 h-10 rounded-full backdrop-blur-md border flex items-center justify-center transition ${liked ? 'bg-red-500/20 border-red-500/30 text-red-400' : 'bg-white/10 border-white/10 text-white hover:bg-white/20'}`}>
            <Heart className={`w-5 h-5 ${liked ? 'fill-current' : ''}`} />
          </button>
          <button className="w-10 h-10 rounded-full backdrop-blur-md bg-white/10 border border-white/10 flex items-center justify-center text-white hover:bg-white/20 transition">
            <Share2 className="w-5 h-5" />
          </button>
        </div>

        {/* Hero text */}
        <div className="absolute bottom-6 left-0 right-0 z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 mb-2">
              {concert.genre && (
                <span className="backdrop-blur-md bg-white/10 text-white/80 px-3 py-0.5 rounded-full text-xs border border-white/10 flex items-center gap-1">
                  <Music className="w-3 h-3" /> {concert.genre}
                </span>
              )}
              <span className={`text-xs px-3 py-0.5 rounded-full backdrop-blur-md ${concert.status === 'upcoming' ? 'bg-green-500/20 text-green-400 border border-green-500/20' : 'bg-white/10 text-white/60 border border-white/10'}`}>
                {concert.status}
              </span>
            </div>
            <h1 className="font-bebas text-5xl sm:text-7xl tracking-wider leading-[0.9] text-white drop-shadow-2xl">
              {concert.artist_name}
            </h1>
            {concert.tour_name && <p className="text-lg text-white/50 mt-1">{concert.tour_name}</p>}
          </div>
        </div>
      </section>

      {/* ══════════ CONTENT ══════════ */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* LEFT — Concert Info */}
          <div className="flex-1 lg:max-w-[58%]">

            {/* Quick info pills */}
            <div className="flex flex-wrap gap-2 mb-6">
              <span className="flex items-center gap-2 bg-surface rounded-xl px-4 py-3 border border-border-base text-sm">
                <MapPin className="w-4 h-4 text-text-dim" />
                <div>
                  <p className="font-medium text-text-primary">{concert.venue}</p>
                  <p className="text-xs text-text-dim">{concert.city}, {concert.state || 'Maharashtra'}</p>
                </div>
              </span>
              <span className="flex items-center gap-2 bg-surface rounded-xl px-4 py-3 border border-border-base text-sm">
                <Calendar className="w-4 h-4 text-text-dim" />
                <div>
                  <p className="font-medium text-text-primary">{formatDate(concert.concert_date)}</p>
                  <p className="text-xs text-text-dim flex items-center gap-1"><Clock className="w-3 h-3" /> {formatTime(concert.concert_time)}</p>
                </div>
              </span>
            </div>

            {/* Availability bar */}
            <div className="bg-surface rounded-2xl p-5 border border-border-base mb-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-text-muted flex items-center gap-2"><Ticket className="w-4 h-4" /> Availability</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold">{totalRemaining.toLocaleString()}</span>
                  <span className="text-text-dim text-xs">/ {totalCapacity.toLocaleString()} seats</span>
                </div>
              </div>
              <div className="h-2 bg-surface-2 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-1000"
                  style={{
                    width: `${soldPct}%`,
                    background: soldPct > 80 ? 'linear-gradient(90deg, #ff4444, #ff6666)' : `linear-gradient(90deg, ${accent}, ${accent}88)`
                  }} />
              </div>
              <div className="flex justify-between mt-1.5 text-xs">
                <span className={`${soldPct > 80 ? 'text-red-400' : 'text-text-dim'}`}>{soldPct}% sold</span>
                {soldPct > 70 && <span className="text-red-400 font-medium flex items-center gap-1"><Zap className="w-3 h-3" /> Selling fast!</span>}
              </div>
            </div>

            {/* Description */}
            {concert.description && (
              <div className="mb-6">
                <h3 className="font-bebas text-xl tracking-wider mb-3 flex items-center gap-2">
                  <Info className="w-4 h-4 text-accent" /> About This Concert
                </h3>
                <p className="text-text-muted text-sm leading-relaxed">{concert.description}</p>
              </div>
            )}

            {/* Highlights */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              {[
                { emoji: '🎤', label: 'Live Performance' },
                { emoji: '📱', label: 'E-Ticket Entry' },
                { emoji: '🛡️', label: '100% Refundable' }
              ].map((h, i) => (
                <div key={i} className="bg-surface rounded-xl p-3 border border-border-base text-center">
                  <div className="text-xl mb-1">{h.emoji}</div>
                  <p className="text-[11px] text-text-dim">{h.label}</p>
                </div>
              ))}
            </div>

            {/* Venue card */}
            <div className="bg-surface rounded-2xl overflow-hidden border border-border-base">
              <div className="relative h-32 overflow-hidden">
                <img src={concert.banner_url || '/posters/1.png'} alt="Venue"
                  className="w-full h-full object-cover opacity-30" />
                <div className="absolute inset-0 bg-gradient-to-t from-surface to-transparent" />
                <div className="absolute bottom-3 left-4">
                  <h3 className="font-bebas text-lg tracking-wider">Venue Information</h3>
                </div>
              </div>
              <div className="p-4">
                <p className="text-text-muted text-sm">{concert.venue}, {concert.city}, {concert.state || 'Maharashtra'}</p>
                <a href={`https://www.google.com/maps/search/${encodeURIComponent(concert.venue + ' ' + concert.city)}`}
                  target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm mt-3 px-4 py-2 rounded-lg bg-surface-2 border border-border-base text-text-muted hover:text-accent hover:border-accent/30 transition-all">
                  <MapPin className="w-3.5 h-3.5" /> View on Maps <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

          {/* RIGHT — Ticket Selection */}
          <div className="lg:w-[42%]">
            <div className="lg:sticky lg:top-20 space-y-4">
              {/* Venue map */}
              <VenueMap selectedTier={selectedTier} onSelect={setSelectedTier} tiers={concert.tiers || []} accentColor={accent} />

              {/* Tier cards */}
              <div className="space-y-2">
                <p className="text-xs text-text-muted uppercase tracking-wider font-medium">Choose Your Section</p>
                {(concert.tiers || []).map(tier => (
                  <TierCard key={tier.tier_id} tier={tier} selected={selectedTier?.tier_id === tier.tier_id}
                    onSelect={(t) => { setSelectedTier(t); setQuantity(1); }} accentColor={accent} />
                ))}
              </div>

              {/* Order summary */}
              {selectedTier && (
                <div className="bg-surface rounded-2xl border border-border-base p-5 space-y-4 animate-fade-in" style={{ borderColor: `${accent}30` }}>
                  {/* Quantity */}
                  <div>
                    <p className="text-xs text-text-muted uppercase tracking-wider mb-2">How many tickets?</p>
                    <div className="flex items-center gap-3">
                      <button onClick={() => setQuantity(q => Math.max(1, q - 1))}
                        className="w-10 h-10 rounded-xl bg-surface-2 border border-border-base flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-surface-3 transition">
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="text-2xl font-bold w-10 text-center" style={{ color: accent }}>{quantity}</span>
                      <button onClick={() => setQuantity(q => Math.min(maxQty, q + 1))}
                        className="w-10 h-10 rounded-xl bg-surface-2 border border-border-base flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-surface-3 transition">
                        <Plus className="w-4 h-4" />
                      </button>
                      <span className="text-xs text-text-dim ml-1">Max {maxQty}</span>
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="border-t border-border-base pt-4 space-y-2.5">
                    <div className="flex justify-between text-sm text-text-muted">
                      <span>{selectedTier.tier_name} × {quantity}</span>
                      <span>{formatPriceDecimal(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-text-muted">
                      <span>Convenience fee (5%)</span>
                      <span>{formatPriceDecimal(fee)}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold pt-3 border-t border-border-base">
                      <span>Total</span>
                      <span style={{ color: accent }}>{formatPriceDecimal(total)}</span>
                    </div>
                  </div>

                  <button onClick={handleProceed}
                    className="w-full py-3.5 rounded-xl font-bold text-sm transition-all duration-300 hover:scale-[1.02] hover:shadow-lg active:scale-[0.98] flex items-center justify-center gap-2"
                    style={{ background: accent, color: '#060608', boxShadow: `0 0 25px ${accent}25` }}>
                    <Ticket className="w-4 h-4" /> Proceed to Checkout
                  </button>

                  <p className="text-[10px] text-text-dim text-center flex items-center justify-center gap-1">
                    <Shield className="w-3 h-3" /> Secure checkout · Instant delivery
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
