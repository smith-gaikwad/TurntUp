import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getConcerts } from '../api/concerts';
import { useAuth } from '../contexts/AuthContext';
import ConcertCard from '../components/ConcertCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatPrice } from '../utils/formatPrice';
import { formatDateShort, formatTime } from '../utils/formatDate';
import { ChevronLeft, ChevronRight, MapPin, Calendar, Clock, Sparkles, Music, Users, Building, ArrowRight, Flame, Zap, TrendingUp, Star, Shield, Ticket, Timer } from 'lucide-react';

const GENRES = ['All', 'R&B', 'Rock', 'Bollywood', 'EDM', 'Punjabi', 'Indie', 'Electronic'];

export default function HomePage() {
  const [concerts, setConcerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [heroIndex, setHeroIndex] = useState(0);
  const [activeGenre, setActiveGenre] = useState('All');
  const [heroTransitioning, setHeroTransitioning] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    getConcerts().then(({ data }) => {
      setConcerts(data.data.concerts || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const hotConcerts = concerts.filter(c => (c.sold_percentage || 0) > 40).slice(0, 5);
  const heroList = hotConcerts.length > 0 ? hotConcerts : concerts.slice(0, 5);

  const changeHero = useCallback((nextIndex) => {
    setHeroTransitioning(true);
    setTimeout(() => {
      setHeroIndex(nextIndex);
      setTimeout(() => setHeroTransitioning(false), 50);
    }, 400);
  }, []);

  useEffect(() => {
    if (heroList.length <= 1) return;
    const timer = setInterval(() => {
      changeHero((heroIndex + 1) % heroList.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [heroList.length, heroIndex, changeHero]);

  const filteredConcerts = activeGenre === 'All' ? concerts : concerts.filter(c => c.genre === activeGenre);
  const heroConcert = heroList[heroIndex];
  const trendingConcerts = [...concerts].sort((a, b) => (b.sold_percentage || 0) - (a.sold_percentage || 0)).slice(0, 6);

  if (loading) return <LoadingSpinner fullPage />;

  const startingPrice = heroConcert?.starting_price || (heroConcert?.tiers?.length > 0 ? Math.min(...heroConcert.tiers.map(t => parseFloat(t.price))) : 0);

  return (
    <div className="overflow-hidden">

      {/* ══════════════════════════════════════════════
          HERO SECTION — Full-bleed cinematic banner
          ══════════════════════════════════════════════ */}
      {heroConcert && (
        <section className="relative h-[90vh] min-h-[640px] max-h-[960px]">
          {/* Single active image with Ken Burns */}
          <div className={`absolute inset-0 transition-opacity duration-500 ${heroTransitioning ? 'opacity-0' : 'opacity-100'}`}>
            <img
              key={heroConcert.concert_id}
              src={heroConcert.banner_url || '/posters/1.png'}
              alt=""
              className="absolute inset-0 w-full h-full object-cover animate-kenburns"
            />
          </div>

          {/* Gradient overlays for readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/50 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-transparent to-black/40" />
          <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#050507] to-transparent" />

          {/* Colored ambient wash */}
          <div className="absolute inset-0 transition-all duration-1000 mix-blend-soft-light"
            style={{ background: `radial-gradient(ellipse at 25% 65%, ${heroConcert.accent_color}30, transparent 65%)` }} />

          {/* Content — centered */}
          <div className="relative z-10 h-full flex flex-col items-center justify-end pb-24 sm:pb-28 text-center">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex flex-col items-center">
              <div className={`max-w-4xl flex flex-col items-center transition-all duration-500 ${heroTransitioning ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}>
                {/* Category + urgency badges */}
                <div className="flex items-center justify-center gap-2 mb-5">
                  <span className="backdrop-blur-md bg-white/8 text-white/70 px-3.5 py-1.5 rounded-full text-[11px] font-medium border border-white/8 flex items-center gap-1.5 uppercase tracking-wider">
                    <Music className="w-3 h-3" /> {heroConcert.genre}
                  </span>
                  {(heroConcert.sold_percentage || 0) > 60 && (
                    <span className="backdrop-blur-md bg-red-500/15 text-red-400 px-3 py-1.5 rounded-full text-[11px] font-bold border border-red-500/15 flex items-center gap-1 animate-pulse">
                      <Flame className="w-3 h-3" /> SELLING FAST
                    </span>
                  )}
                </div>

                {/* Artist name — massive */}
                <h1 className="font-bebas text-[4.5rem] sm:text-[7rem] lg:text-[8rem] tracking-wider leading-[0.85] text-white drop-shadow-2xl">
                  {heroConcert.artist_name}
                </h1>

                {heroConcert.tour_name && (
                  <p className="text-lg sm:text-xl text-white/40 mt-2 font-light tracking-wide">{heroConcert.tour_name}</p>
                )}

                {/* Info pills */}
                <div className="flex flex-wrap justify-center items-center gap-2.5 mt-6">
                  <span className="flex items-center gap-1.5 backdrop-blur-sm bg-white/5 px-3.5 py-2 rounded-lg text-white/55 text-sm border border-white/5">
                    <MapPin className="w-3.5 h-3.5" />{heroConcert.venue}, {heroConcert.city}
                  </span>
                  <span className="flex items-center gap-1.5 backdrop-blur-sm bg-white/5 px-3.5 py-2 rounded-lg text-white/55 text-sm border border-white/5">
                    <Calendar className="w-3.5 h-3.5" />{formatDateShort(heroConcert.concert_date)}
                  </span>
                  <span className="flex items-center gap-1.5 backdrop-blur-sm bg-white/5 px-3.5 py-2 rounded-lg text-white/55 text-sm border border-white/5">
                    <Clock className="w-3.5 h-3.5" />{formatTime(heroConcert.concert_time)}
                  </span>
                </div>

                {/* Capacity indicator */}
                <div className="mt-5 max-w-xs w-full mx-auto">
                  <div className="h-1 bg-white/8 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-1000"
                      style={{
                        width: `${heroConcert.sold_percentage || 0}%`,
                        background: `linear-gradient(90deg, ${heroConcert.accent_color}, ${heroConcert.accent_color}80)`
                      }} />
                  </div>
                  <p className="text-[11px] text-white/25 mt-1.5 text-center">{heroConcert.sold_percentage || 0}% tickets sold</p>
                </div>

                {/* CTA */}
                <div className="flex justify-center items-center gap-4 mt-7">
                  <button onClick={() => navigate(`/concerts/${heroConcert.concert_id}`)}
                    className="group/btn px-8 py-4 rounded-xl font-bold text-sm transition-all duration-300 hover:scale-105 hover:shadow-2xl active:scale-[0.97] flex items-center gap-2.5"
                    style={{
                      background: heroConcert.accent_color,
                      color: '#050507',
                      boxShadow: `0 0 40px ${heroConcert.accent_color}25, 0 0 80px ${heroConcert.accent_color}10`
                    }}>
                    <Ticket className="w-4 h-4" />
                    Book Now from {formatPrice(startingPrice)}
                    <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>

              {/* Hero navigation — bottom right */}
              {heroList.length > 1 && (
                <div className="absolute bottom-8 right-6 sm:right-12 flex items-center gap-4">
                  <button onClick={() => changeHero((heroIndex - 1 + heroList.length) % heroList.length)}
                    className="w-10 h-10 rounded-full backdrop-blur-md bg-white/8 border border-white/8 flex items-center justify-center text-white/50 hover:bg-white/15 hover:text-white transition">
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <div className="flex gap-2">
                    {heroList.map((hc, i) => (
                      <button key={i} onClick={() => changeHero(i)}
                        className={`h-1.5 rounded-full transition-all duration-500 ${i === heroIndex ? 'w-10' : 'w-2 bg-white/15 hover:bg-white/25'}`}
                        style={i === heroIndex ? { background: heroConcert.accent_color } : {}} />
                    ))}
                  </div>
                  <button onClick={() => changeHero((heroIndex + 1) % heroList.length)}
                    className="w-10 h-10 rounded-full backdrop-blur-md bg-white/8 border border-white/8 flex items-center justify-center text-white/50 hover:bg-white/15 hover:text-white transition">
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════
          TRENDING NOW — Horizontal poster strip
          ══════════════════════════════════════════════ */}
      <section className="relative -mt-4 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center gap-2 mb-6">
            <h2 className="font-bebas text-2xl tracking-wider text-text-muted flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-accent" /> Trending Now
            </h2>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-none snap-x justify-center">
            {trendingConcerts.map(c => (
              <div key={c.concert_id}
                onClick={() => navigate(`/concerts/${c.concert_id}`)}
                className="flex-shrink-0 w-[280px] sm:w-[320px] snap-start cursor-pointer group">
                <div className="relative rounded-xl overflow-hidden aspect-[16/7]">
                  <img src={c.banner_url || '/posters/1.png'} alt={c.artist_name}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-3.5 flex flex-col items-center text-center">
                    <p className="font-bebas text-lg tracking-wider text-white leading-tight">{c.artist_name}</p>
                    <div className="flex items-center justify-center gap-2 text-white/45 text-[11px] mt-0.5">
                      <span className="flex items-center gap-1"><Calendar className="w-2.5 h-2.5" />{formatDateShort(c.concert_date)}</span>
                      <span>·</span>
                      <span className="flex items-center gap-1"><MapPin className="w-2.5 h-2.5" />{c.city}</span>
                    </div>
                  </div>
                  {(c.sold_percentage || 0) > 70 && (
                    <div className="absolute top-2.5 right-2.5 bg-red-500/90 text-white text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-0.5">
                      <Zap className="w-2.5 h-2.5" /> {c.sold_percentage}% SOLD
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          STATS BANNER — Numbers that impress
          ══════════════════════════════════════════════ */}
      <section className="border-y border-border-base bg-surface/40 backdrop-blur-sm mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 grid grid-cols-4 gap-4 text-center">
          {[
            { icon: Sparkles, value: `${concerts.length}+`, label: 'Live Events', color: '#F5E642' },
            { icon: Users, value: `${Math.round(concerts.reduce((s, c) => s + (c.total_capacity || 0), 0) / 1000)}K+`, label: 'Total Seats', color: '#00CFFF' },
            { icon: Building, value: `${new Set(concerts.map(c => c.venue)).size}`, label: 'Venues', color: '#FF6B00' },
            { icon: Star, value: '4.9', label: 'User Rating', color: '#FF3A8C' }
          ].map(({ icon: Icon, value, label, color }, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <Icon className="w-5 h-5" style={{ color }} />
              <span className="text-2xl sm:text-3xl font-bold text-text-primary">{value}</span>
              <span className="text-[11px] text-text-dim">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          FEATURED CONCERTS — Genre filter + poster grid
          ══════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-4">
        <div className="flex flex-col items-center justify-center mb-6 gap-2">
          <h2 className="font-bebas text-4xl tracking-wider">Featured Concerts</h2>
          <Link to="/browse" className="text-sm text-accent hover:underline flex items-center gap-1 group">
            View all <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Genre chips */}
        <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-none justify-center">
          {GENRES.map(g => (
            <button key={g} onClick={() => setActiveGenre(g)}
              className={`px-5 py-2 rounded-full text-sm whitespace-nowrap transition-all duration-300 ${
                activeGenre === g
                  ? 'bg-accent text-primary font-semibold shadow-lg shadow-accent/20'
                  : 'bg-surface-2 text-text-muted hover:bg-surface-3 border border-border-base hover:border-accent/30'
              }`}>
              {g}
            </button>
          ))}
        </div>
      </section>

      {/* Concert Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 stagger-children">
          {filteredConcerts.slice(0, 8).map(c => (
            <div key={c.concert_id} className="animate-fade-in opacity-0">
              <ConcertCard concert={c} />
            </div>
          ))}
        </div>
        {filteredConcerts.length > 8 && (
          <div className="text-center mt-12">
            <button onClick={() => navigate('/browse')}
              className="px-8 py-3.5 rounded-xl bg-surface border border-border-base text-text-muted text-sm hover:bg-surface-2 hover:border-accent/30 hover:text-text-primary transition-all duration-300 flex items-center gap-2 mx-auto group">
              Browse All Concerts <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        )}
      </section>

      {/* ══════════════════════════════════════════════
          WHY TURNTUP — Trust section
          ══════════════════════════════════════════════ */}
      <section className="border-t border-border-base bg-surface/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="font-bebas text-2xl tracking-wider text-center text-text-muted mb-10">Why TurntUp?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { icon: Shield, title: 'Secure Payments', desc: 'Bank-grade encryption for every transaction. Your money is always safe.', color: '#3CC87A' },
              { icon: Zap, title: 'Instant E-Tickets', desc: 'Get your tickets immediately. No queues, no waiting. Just scan & enter.', color: '#F5E642' },
              { icon: Star, title: '100% Authentic', desc: 'Every ticket is verified. Zero tolerance for fraud or scalping.', color: '#FF6B00' }
            ].map((item, i) => (
              <div key={i} className="text-center p-8 rounded-2xl bg-surface border border-border-base hover:border-accent/20 transition-all duration-300 group hover:-translate-y-1">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4 transition-colors"
                  style={{ background: `${item.color}12` }}>
                  <item.icon className="w-6 h-6" style={{ color: item.color }} />
                </div>
                <h3 className="font-bebas text-lg tracking-wider mb-2">{item.title}</h3>
                <p className="text-text-dim text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
