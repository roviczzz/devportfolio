import { createContext, useContext, useState, useCallback, useRef, type ReactNode } from 'react';
import { useSpring, animated } from '@react-spring/web';

type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue>({ showToast: () => {} });

export const useToast = () => useContext(ToastContext);

const ICONS: Record<ToastType, string> = {
  success: '✓',
  error: '✕',
  info: 'ℹ',
};

const COLORS: Record<ToastType, { bg: string; icon: string; border: string }> = {
  success: { bg: 'rgba(52,199,89,0.15)', icon: '#34c759', border: 'rgba(52,199,89,0.3)' },
  error: { bg: 'rgba(255,59,48,0.15)', icon: '#ff3b30', border: 'rgba(255,59,48,0.3)' },
  info: { bg: 'rgba(0,122,255,0.15)', icon: '#007aff', border: 'rgba(0,122,255,0.3)' },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const idRef = useRef(0);

  const removeToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = ++idRef.current;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => removeToast(id), 3500);
  }, [removeToast]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div style={{
        position: 'fixed',
        top: 16,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        pointerEvents: 'none',
      }}>
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastItem({ toast }: { toast: Toast }) {
  const c = COLORS[toast.type];

  const spring = useSpring({
    from: { opacity: 0, transform: 'translateY(-20px) scale(0.95)' },
    to: { opacity: 1, transform: 'translateY(0px) scale(1)' },
    config: { tension: 300, friction: 22 },
  });

  return (
    <animated.div
      style={{
        ...spring,
        pointerEvents: 'auto',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '12px 20px',
        borderRadius: 12,
        background: 'rgba(255,255,255,0.92)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: `1px solid ${c.border}`,
        boxShadow: '0 4px 20px rgba(0,0,0,0.1), 0 1px 3px rgba(0,0,0,0.06)',
        fontFamily: "'Inter', -apple-system, sans-serif",
        fontSize: '0.875rem',
        fontWeight: 500,
        color: '#1d1d1f',
        whiteSpace: 'nowrap',
        maxWidth: 'calc(100vw - 32px)',
      }}
    >
      <span style={{
        width: 22,
        height: 22,
        borderRadius: '50%',
        background: c.bg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '0.75rem',
        fontWeight: 700,
        color: c.icon,
        flexShrink: 0,
      }}>
        {ICONS[toast.type]}
      </span>
      {toast.message}
    </animated.div>
  );
}
