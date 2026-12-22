export type ToastKind = 'success' | 'error' | 'info';

export interface ToastNotification {
  id: number;
  kind: ToastKind;
  message: string;
}

type ToastListener = (notification: ToastNotification) => void;

let listener: ToastListener | null = null;
let nextNotificationId = 0;

export function showToast(message: string, kind: ToastKind = 'info'): void {
  const notification = {
    id: ++nextNotificationId,
    kind,
    message,
  };

  listener?.(notification);
}

export function subscribeToToasts(nextListener: ToastListener): () => void {
  listener = nextListener;

  return () => {
    if (listener === nextListener) listener = null;
  };
}
