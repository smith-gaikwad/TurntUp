import { useNavigate } from 'react-router-dom';
import { MapPin, Calendar, Flame, ArrowRight } from 'lucide-react';
import { formatPrice } from '../utils/formatPrice';
import { formatDateShort } from '../utils/formatDate';

export default function ConcertCard({ concert, variant = 'default' }) {
  const navigate = useNavigate();
  const soldPct = concert.sold_percentage || 0;
  const isHot = soldPct > 60;
  const isAlmostGone = soldPct > 85;
  const startingPrice = concert.starting_price || (concert.tiers && concert.tiers.length > 0 ? Math.min(...concert.tiers.map(t => parseFloat(t.price))) : 0);
  const accent = concert.accent_color || '#F5E642';

  return (
    <div
      onClick={() => navigate(`/concerts/${concert.concert_id}`)}
      className="concert-card group relative rounded-2xl overflow-hidden cursor-pointer transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl"
      style={{ '--card-accent': accent }}
    >
      {/* Poster Image */}
      <div className="relative aspect-[3/4] overflow-hidden">
        <img
          src={concert.banner_url || '/posters/1.png'}
          alt={concert.artist_name}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          loading="lazy"
        />

        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />

        {/* Accent glow on hover */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-30 transition-opacity duration-500"
          style={{ background: `linear-gradient(135deg, ${accent}40, transparent 60%)` }} />

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex justify-center items-start gap-2 z-10">
          {concert.genre && (
            <span className="backdrop-blur-md bg-white/10 text-white px-3 py-1 rounded-full text-[11px] font-medium border border-white/10">
              {concert.genre}
            </span>
          )}
          {isHot && (
            <span className="flex items-center gap-1 backdrop-blur-md bg-red-500/20 text-red-400 px-2.5 py-1 rounded-full text-[11px] font-bold border border-red-500/20 animate-pulse">
              <Flame className="w-3 h-3" /> {isAlmostGone ? 'ALMOST GONE' : 'SELLING FAST'}
            </span>
          )}
        </div>

        {/* Bottom content overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-4 z-10 flex flex-col items-center text-center">
          {/* Artist name */}
          <h3 className="font-bebas text-3xl tracking-wider text-white leading-tight drop-shadow-lg group-hover:text-shadow-glow transition-all"
            style={{ '--glow-color': accent }}>
            {concert.artist_name}
          </h3>

          {/* Tour name */}
          {concert.tour_name && (
            <p className="text-white/60 text-sm mt-0.5 font-light">{concert.tour_name}</p>
          )}

          {/* Info row */}
          <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 mt-2.5 text-white/50 text-xs">
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3" />{concert.venue}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />{formatDateShort(concert.concert_date)}
            </span>
          </div>

          {/* Sold progress */}
          <div className="mt-3 w-full">
            <div className="h-1 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-1000 ease-out"
                style={{
                  width: `${Math.min(soldPct, 100)}%`,
                  background: soldPct > 80 ? `linear-gradient(90deg, #ff4444, #ff6666)` : `linear-gradient(90deg, ${accent}, ${accent}99)`
                }}
              />
            </div>
            <div className="flex justify-center items-center mt-1.5">
              <span className={`text-[10px] ${soldPct > 80 ? 'text-red-400' : 'text-white/40'}`}>
                {soldPct}% sold
              </span>
            </div>
          </div>

          {/* Price row */}
          <div className="flex flex-col items-center justify-center mt-3 pt-3 border-t border-white/10 w-full gap-2">
            <div>
              <span className="text-[10px] text-white/40 block text-center">Starting from</span>
              <span className="text-lg font-bold text-white block text-center">{formatPrice(startingPrice)}</span>
            </div>
            <div className="w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-110"
              style={{ background: accent }}>
              <ArrowRight className="w-4 h-4 text-black" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
