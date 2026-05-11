import { useState, useEffect, useCallback } from 'react';
import { getConcerts } from '../api/concerts';
import ConcertCard from '../components/ConcertCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { Search, SlidersHorizontal, X, Music } from 'lucide-react';

const GENRES = ['R&B', 'Rock', 'Bollywood', 'EDM', 'Punjabi', 'Indie', 'Electronic'];
const SORT_OPTIONS = [
  { value: 'date_asc', label: 'Date (Earliest)' },
  { value: 'date_desc', label: 'Date (Latest)' },
  { value: 'price_asc', label: 'Price (Low → High)' },
  { value: 'popularity', label: 'Popularity' }
];

export default function BrowsePage() {
  const [concerts, setConcerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [sort, setSort] = useState('date_asc');
  const [showFilters, setShowFilters] = useState(false);

  const fetchConcerts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { sort };
      if (search) params.search = search;
      if (selectedGenres.length > 0) params.genre = selectedGenres.join(',');
      const { data } = await getConcerts(params);
      setConcerts(data.data.concerts || []);
    } catch { setConcerts([]); }
    setLoading(false);
  }, [search, selectedGenres, sort]);

  useEffect(() => {
    const timer = setTimeout(fetchConcerts, 300);
    return () => clearTimeout(timer);
  }, [fetchConcerts]);

  const toggleGenre = (g) => {
    setSelectedGenres(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g]);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-1 h-6 rounded-full bg-accent" />
          <h1 className="font-bebas text-4xl tracking-wider">Browse Concerts</h1>
        </div>
        <p className="text-text-dim text-sm ml-3">Discover live events happening near you</p>
      </div>

      {/* Search + Filter bar */}
      <div className="flex gap-3 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-dim" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search artists, venues, cities..."
            className="w-full pl-11 pr-10 py-3 bg-surface border border-border-base rounded-2xl text-sm text-text-primary placeholder:text-text-dim focus:border-accent/40 focus:shadow-lg focus:shadow-accent/5 transition-all" />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-text-dim hover:text-text-muted">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <button onClick={() => setShowFilters(!showFilters)}
          className={`px-5 py-3 rounded-2xl border text-sm flex items-center gap-2 transition-all ${showFilters ? 'bg-accent text-primary border-accent shadow-lg shadow-accent/20' : 'bg-surface border-border-base text-text-muted hover:bg-surface-2 hover:border-accent/30'}`}>
          <SlidersHorizontal className="w-4 h-4" /> Filters
          {selectedGenres.length > 0 && (
            <span className="w-5 h-5 rounded-full bg-primary text-accent text-[10px] font-bold flex items-center justify-center">{selectedGenres.length}</span>
          )}
        </button>
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="bg-surface rounded-2xl border border-border-base p-6 mb-6 animate-slide-down">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-xs text-text-muted uppercase tracking-wider mb-3 font-medium">Genre</p>
              <div className="flex flex-wrap gap-2">
                {GENRES.map(g => (
                  <button key={g} onClick={() => toggleGenre(g)}
                    className={`px-4 py-1.5 rounded-full text-xs flex items-center gap-1.5 transition-all ${selectedGenres.includes(g) ? 'bg-accent text-primary font-semibold shadow-lg shadow-accent/20' : 'bg-surface-2 text-text-muted border border-border-base hover:bg-surface-3 hover:border-accent/30'}`}>
                    <Music className="w-3 h-3" /> {g}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-text-muted uppercase tracking-wider mb-3 font-medium">Sort By</p>
              <select value={sort} onChange={e => setSort(e.target.value)}
                className="w-full bg-surface-2 border border-border-base rounded-xl px-4 py-2.5 text-sm text-text-primary focus:border-accent/40 transition">
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>
          {selectedGenres.length > 0 && (
            <button onClick={() => setSelectedGenres([])} className="text-xs text-accent mt-4 hover:underline">Clear all filters</button>
          )}
        </div>
      )}

      {/* Results count */}
      {!loading && concerts.length > 0 && (
        <p className="text-xs text-text-dim mb-4">{concerts.length} event{concerts.length !== 1 ? 's' : ''} found</p>
      )}

      {/* Results */}
      {loading ? (
        <LoadingSpinner />
      ) : concerts.length === 0 ? (
        <EmptyState title="No concerts found" message="Try adjusting your search or filters" />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 stagger-children">
          {concerts.map(c => (
            <div key={c.concert_id} className="animate-fade-in opacity-0">
              <ConcertCard concert={c} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
