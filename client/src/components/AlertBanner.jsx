import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export default function AlertBanner({ type = 'error', message, onDismiss }) {
  if (!message) return null;

  const styles = {
    error: 'bg-red-50/90 border-red-200 text-red-900',
    success: 'bg-emerald-50/90 border-emerald-200 text-emerald-900',
    info: 'bg-blue-50/90 border-blue-200 text-blue-900',
  };

  const icons = {
    error: <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />,
    success: <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />,
    info: <Info className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />,
  };

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`flex items-start justify-between gap-3 px-4 py-3 text-sm border rounded-lg ${styles[type] || styles.info}`}
    >
      <div className="flex items-start gap-2.5">
        {icons[type] || icons.info}
        <p className="leading-relaxed">{message}</p>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="p-1 rounded hover:bg-black/5 transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
