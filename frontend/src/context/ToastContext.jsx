import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { CircleAlert, CircleCheck, X } from 'lucide-react';

const ToastContext = createContext(null);
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);
  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);
  const show = useCallback((type, message) => {
    const id = (nextId.current += 1);
    setToasts((list) => [...list.slice(-2), { id, type, message }]);
    setTimeout(() => dismiss(id), 5000);
  }, [dismiss]);
  const value = useMemo(
    () => ({ success: (m) => show('success', m), error: (m) => show('error', m) }),
    [show]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-center gap-2 sm:left-auto sm:items-end">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-md bg-ink p-3 text-sm text-white shadow-lg">
            {t.type === 'error'
              ? <CircleAlert size={18} className="mt-0.5 shrink-0 text-red-300" aria-hidden />
              : <CircleCheck size={18} className="mt-0.5 shrink-0 text-emerald-300" aria-hidden />}
            <p className="flex-1">{t.message}</p>
            <button type="button" onClick={() => dismiss(t.id)} aria-label="Dismiss notification"><X size={18} /></button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
