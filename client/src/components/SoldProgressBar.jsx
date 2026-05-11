export default function SoldProgressBar({ percentage = 0, accentColor = '#F5E642', showLabel = true }) {
  const color = percentage > 80 ? '#FF3A3A' : accentColor;

  return (
    <div>
      {showLabel && (
        <div className="flex justify-between text-xs mb-1">
          <span className="text-text-dim">{percentage}% sold</span>
          {percentage > 80 && <span className="text-danger font-medium">Selling fast!</span>}
        </div>
      )}
      <div className="h-1.5 bg-surface-2 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{
            width: `${Math.min(percentage, 100)}%`,
            background: `linear-gradient(90deg, ${color}, ${color}88)`
          }}
        />
      </div>
    </div>
  );
}
