// Toast state management using a minimal pub/sub pattern
// (no external state library to avoid coupling to React context/zustand for a UI primitive)

export type ToastType = "default" | "success" | "error" | "info" | "warning";

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface Toast {
  id: string;
  title: string;
  description?: string;
  type: ToastType;
  action?: ToastAction;
  duration?: number;
  createdAt: number;
}

type Listener = (toasts: Toast[]) => void;

let toasts: Toast[] = [];
let listeners: Set<Listener> = new Set();
let toastIdCounter = 0;

function emit() {
  const snapshot = toasts.slice();
  listeners.forEach((l) => l(snapshot));
}

function scheduleDismiss(id: string, delay: number) {
  window.setTimeout(() => {
    dismissToast(id);
  }, delay);
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  listener(toasts.slice());
  return () => {
    listeners.delete(listener);
  };
}

export function addToast(options: {
  title: string;
  description?: string;
  type?: ToastType;
  action?: ToastAction;
  duration?: number;
}): string {
  const id = `toast-${++toastIdCounter}-${Date.now()}`;
  const toast: Toast = {
    id,
    title: options.title,
    description: options.description,
    type: options.type ?? "default",
    action: options.action,
    duration: options.duration ?? 5000,
    createdAt: Date.now(),
  };
  toasts = [...toasts, toast];
  emit();
  scheduleDismiss(id, toast.duration ?? 5000);
  return id;
}

export function dismissToast(id: string) {
  toasts = toasts.filter((t) => t.id !== id);
  emit();
}

export function dismissAllToasts() {
  toasts = [];
  emit();
}

// Convenience API mimicking sonner to make migration easy
export const toast = {
  default(title: string, options?: { description?: string; action?: ToastAction; duration?: number }) {
    return addToast({ title, type: "default", ...options });
  },
  success(title: string, options?: { description?: string; action?: ToastAction; duration?: number }) {
    return addToast({ title, type: "success", ...options });
  },
  error(title: string, options?: { description?: string; action?: ToastAction; duration?: number }) {
    return addToast({ title, type: "error", ...options });
  },
  info(title: string, options?: { description?: string; action?: ToastAction; duration?: number }) {
    return addToast({ title, type: "info", ...options });
  },
  warning(title: string, options?: { description?: string; action?: ToastAction; duration?: number }) {
    return addToast({ title, type: "warning", ...options });
  },
};
