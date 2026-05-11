import { SearchX } from 'lucide-react';

export default function EmptyState({ icon: Icon = SearchX, title = 'Nothing here', message = 'No items found' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-full bg-surface-2 flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-text-dim" />
      </div>
      <h3 className="font-bebas text-xl tracking-wider text-text-muted">{title}</h3>
      <p className="text-text-dim text-sm mt-1 max-w-xs">{message}</p>
    </div>
  );
}
