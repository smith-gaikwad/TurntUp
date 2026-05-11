export default function StatCard({ icon: Icon, label, value, sub, color = '#F5E642' }) {
  return (
    <div className="bg-surface rounded-xl border border-border-base p-5 hover:border-surface-3 transition-colors">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-text-muted text-xs uppercase tracking-wider">{label}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
          {sub && <p className="text-text-dim text-xs mt-1">{sub}</p>}
        </div>
        {Icon && (
          <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${color}15` }}>
            <Icon className="w-5 h-5" style={{ color }} />
          </div>
        )}
      </div>
    </div>
  );
}
