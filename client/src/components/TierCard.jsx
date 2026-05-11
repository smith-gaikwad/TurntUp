import { Check, Crown, Star } from 'lucide-react';
import { formatPrice } from '../utils/formatPrice';

export default function TierCard({ tier, selected, onSelect, accentColor = '#F5E642' }) {
  const seatsAvailable = tier.seats_available ?? (tier.total_seats - tier.seats_sold);
  const isSoldOut = seatsAvailable <= 0;
  let perks = [];
  try { perks = typeof tier.perks === 'string' ? JSON.parse(tier.perks) : (tier.perks || []); } catch { perks = []; }

  const icons = { VIP: Crown, Floor: Star };
  const Icon = icons[tier.tier_name];

  return (
    <button
      onClick={() => !isSoldOut && onSelect(tier)}
      disabled={isSoldOut}
      className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 ${
        isSoldOut ? 'opacity-40 cursor-not-allowed border-border-base bg-surface' :
        selected ? 'bg-surface-2 border-opacity-100' : 'bg-surface border-border-base hover:border-surface-3 hover:bg-surface-2'
      }`}
      style={selected && !isSoldOut ? { borderColor: accentColor, background: `${accentColor}08` } : {}}
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            {Icon && <Icon className="w-4 h-4" style={{ color: accentColor }} />}
            <span className="font-bebas text-xl tracking-wider">{tier.tier_name}</span>
            {selected && <Check className="w-4 h-4" style={{ color: accentColor }} />}
          </div>
          {tier.description && <p className="text-text-muted text-xs mt-1">{tier.description}</p>}
        </div>
        <div className="text-right">
          <div className="font-semibold text-lg" style={selected ? { color: accentColor } : {}}>{formatPrice(tier.price)}</div>
          <div className={`text-xs ${seatsAvailable < 20 ? 'text-danger' : 'text-text-muted'}`}>
            {isSoldOut ? 'Sold Out' : `${seatsAvailable} left`}
          </div>
        </div>
      </div>

      {perks.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {perks.map((perk, i) => (
            <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-surface-3 text-text-muted">{perk}</span>
          ))}
        </div>
      )}
    </button>
  );
}
