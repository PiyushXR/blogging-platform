export default function Alert({ type = 'error', message, onClose, className = '' }) {
  if (!message) return null;
  const styles = {
    error:   'bg-red-50 border-red-300 text-red-700',
    success: 'bg-green-50 border-green-300 text-green-700',
    info:    'bg-blue-50 border-blue-300 text-blue-700',
    warning: 'bg-yellow-50 border-yellow-300 text-yellow-700',
  };
  const icons = { error: '⚠️', success: '✅', info: 'ℹ️', warning: '⚠️' };
  return (
    <div role="alert" className={`border rounded-xl px-4 py-3 flex items-start gap-3 text-sm ${styles[type]} ${className}`}>
      <span className="shrink-0">{icons[type]}</span>
      <span className="flex-1">{message}</span>
      {onClose && (
        <button onClick={onClose} aria-label="Dismiss" className="shrink-0 opacity-60 hover:opacity-100 leading-none font-bold">✕</button>
      )}
    </div>
  );
}
