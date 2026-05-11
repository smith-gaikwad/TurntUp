import { X } from 'lucide-react';

export default function Modal({ isOpen, onClose, title, children, onConfirm, confirmText = 'Confirm', confirmStyle = 'danger' }) {
  if (!isOpen) return null;

  const btnStyles = {
    danger: 'bg-danger hover:bg-danger/80 text-white',
    accent: 'bg-accent hover:bg-accent-dim text-primary'
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-surface border border-border-base rounded-xl p-6 max-w-md w-full animate-scale-in">
        <button onClick={onClose} className="absolute top-4 right-4 text-text-muted hover:text-text-primary">
          <X className="w-5 h-5" />
        </button>
        {title && <h3 className="font-bebas text-xl tracking-wider mb-3">{title}</h3>}
        <div className="text-text-muted text-sm">{children}</div>
        {onConfirm && (
          <div className="flex gap-3 mt-5">
            <button onClick={onClose} className="flex-1 py-2 rounded-lg bg-surface-2 text-text-muted hover:bg-surface-3 text-sm transition-colors">
              Cancel
            </button>
            <button onClick={onConfirm} className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-colors ${btnStyles[confirmStyle]}`}>
              {confirmText}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
