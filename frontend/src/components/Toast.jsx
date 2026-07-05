import { useCallback, useState } from 'react';
import { X } from 'lucide-react';

export const useToast = () => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}_${Math.random().toString(16).slice(2)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => removeToast(id), 3500);
  }, [removeToast]);

  return { toasts, pushToast, removeToast };
};

export const Toasts = ({ toasts, onRemove }) => {
  if (!toasts || toasts.length === 0) return null;

  const typeStyles = {
    info: 'bg-blue-600 text-white',
    success: 'bg-green-600 text-white',
    error: 'bg-red-600 text-white',
    warning: 'bg-amber-500 text-white',
  };

  return (
    <div className="fixed top-6 right-6 z-[200] flex flex-col gap-3 w-[min(360px,calc(100vw-3rem))]">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`rounded-2xl shadow-lg border border-white/10 px-4 py-3 flex items-start gap-3 ${typeStyles[t.type] || typeStyles.info}`}
        >
          <div className="text-sm font-semibold leading-snug flex-1">{t.message}</div>
          <button
            type="button"
            onClick={() => onRemove(t.id)}
            className="p-1 rounded-lg hover:bg-white/10 transition"
            aria-label="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};

