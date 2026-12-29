import { Check, Info, Smartphone, X } from 'lucide-react';
import type { ToastMessage } from '../types';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed left-1/2 top-5 z-[60] flex w-full max-w-md -translate-x-1/2 flex-col gap-2 px-4"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const icon =
          toast.variant === 'android' ? (
            <Smartphone className="h-4 w-4 text-[var(--sd-accent)]" />
          ) : toast.variant === 'success' ? (
            <Check className="h-4 w-4 text-emerald-300" />
          ) : (
            <Info className="h-4 w-4 text-[var(--sd-muted)]" />
          );

        return (
          <div
            key={toast.id}
            className="sd-animate-toast pointer-events-auto flex items-center gap-3 rounded-2xl border border-[var(--sd-border)] bg-[var(--sd-surface-elevated)] px-4 py-3 shadow-[0_18px_40px_-16px_rgba(0,0,0,0.85)] backdrop-blur-xl"
          >
            <div className="shrink-0">{icon}</div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-[var(--sd-ink)]">{toast.title}</p>
              {toast.description && (
                <p className="truncate text-xs text-[var(--sd-muted)]">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="ปิดการแจ้งเตือน"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--sd-dim)] transition hover:bg-white/10 hover:text-[var(--sd-ink)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
