export default function VenueMap({ selectedTier, onSelect, tiers = [], accentColor = '#F5E642' }) {
  const tierMap = {};
  tiers.forEach(t => { tierMap[t.tier_name] = t; });

  const sections = [
    { name: 'VIP', width: '44%', y: 70, height: 35, rx: 20 },
    { name: 'Floor', width: '62%', y: 115, height: 40, rx: 8 },
    { name: 'Balcony', width: '80%', y: 165, height: 40, rx: 8 },
    { name: 'Gallery', width: '100%', y: 215, height: 40, rx: 8 },
  ];

  return (
    <div className="bg-surface-2 rounded-xl p-4 border border-border-base">
      <p className="text-xs text-text-muted text-center mb-2">Venue Layout</p>
      <svg viewBox="0 0 300 280" className="w-full">
        {/* Stage */}
        <rect x="75" y="15" width="150" height="35" rx="17" fill={accentColor} opacity="0.9" />
        <text x="150" y="37" textAnchor="middle" fill="#060608" fontSize="13" fontWeight="700" fontFamily="'Bebas Neue', sans-serif" letterSpacing="3">STAGE</text>

        {sections.map(sec => {
          const tier = tierMap[sec.name];
          const isSelected = selectedTier?.tier_name === sec.name;
          const isSoldOut = tier && (tier.seats_available ?? (tier.total_seats - tier.seats_sold)) <= 0;
          const w = parseFloat(sec.width) / 100 * 280;
          const x = (300 - w) / 2;

          return (
            <g key={sec.name}
              onClick={() => tier && !isSoldOut && onSelect(tier)}
              className={`${tier && !isSoldOut ? 'cursor-pointer' : 'cursor-not-allowed'}`}
            >
              <rect
                x={x} y={sec.y} width={w} height={sec.height} rx={sec.rx}
                fill={isSelected ? accentColor + '30' : isSoldOut ? '#1e1e22' : '#161618'}
                stroke={isSelected ? accentColor : '#252528'}
                strokeWidth={isSelected ? 2 : 1}
                className="transition-all duration-200"
              />
              <text x="150" y={sec.y + sec.height / 2 + 5} textAnchor="middle"
                fill={isSelected ? accentColor : isSoldOut ? '#555' : '#888'}
                fontSize="11" fontFamily="'Inter', sans-serif" fontWeight="500">
                {sec.name} {isSoldOut ? '(Sold Out)' : ''}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
