import { useToast } from '../contexts/ToastContext';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  const icons = { success: CheckCircle, error: AlertCircle, info: Info };
  const colors = { success: 'border-success/30 text-success', error: 'border-danger/30 text-danger', info: 'border-accent/30 text-accent' };

  return (
    <div className="fixed top-20 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map(toast => {
        const Icon = icons[toast.type] || Info;
        return (
          <div key={toast.id} className={`pointer-events-auto flex items-center gap-3 bg-surface border rounded-lg p-3 pr-4 shadow-lg animate-slide-right min-w-[280px] max-w-[400px] ${colors[toast.type]}`}>
            <Icon className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm text-text-primary flex-1">{toast.message}</p>
            <button onClick={() => removeToast(toast.id)} className="text-text-dim hover:text-text-muted flex-shrink-0">
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
