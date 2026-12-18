import React, { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'info', duration = 4200) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      if (duration > 0) {
        setTimeout(() => removeToast(id), duration);
      }
    },
    [removeToast]
  );

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-[#3DDC97]" strokeWidth={1.75} />,
    error: <AlertTriangle className="w-5 h-5 text-[#FF5A5F]" strokeWidth={1.75} />,
    info: <Info className="w-5 h-5 text-[#FF8A3D]" strokeWidth={1.75} />,
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed top-20 right-4 z-[90] flex flex-col gap-3 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: -24, scale: 0.9, filter: 'blur(12px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: 90, scale: 0.9, filter: 'blur(8px)' }}
              transition={{ type: 'spring', stiffness: 360, damping: 26 }}
              drag="x"
              dragConstraints={{ left: 0, right: 140 }}
              onDragEnd={(_, info) => {
                if (info.offset.x > 65) removeToast(toast.id);
              }}
              className="liquid-glass-dark rounded-2xl p-3.5 pr-4 flex items-start gap-3 pointer-events-auto cursor-grab active:cursor-grabbing"
            >
              <div className="liquid-glass rounded-xl p-2 shrink-0">{icons[toast.type] || icons.info}</div>
              <p className="text-sm text-white/95 leading-snug pt-0.5 flex-1">{toast.message}</p>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                aria-label="Dismiss notification"
                className="text-white/50 hover:text-white transition-colors p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
