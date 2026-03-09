import { X } from 'lucide-react';
import { useToast } from '../hooks/useToast';

const typeStyles = {
  success: 'border-l-success',
  error: 'border-l-error',
  warning: 'border-l-warning',
  info: 'border-l-info',
};

export function ToastContainer() {
  const { toasts, removeToast } = useToast();

  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`card border-l-4 ${typeStyles[toast.type] || typeStyles.info} px-4 py-3 flex items-center gap-3 min-w-[300px] max-w-[420px] animate-slide-right`}
        >
          <p className="text-body text-text-primary flex-1">{toast.message}</p>
          <button
            onClick={() => removeToast(toast.id)}
            className="text-text-muted hover:text-text-primary transition-colors"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
