import toast from 'react-hot-toast';

/**
 * Show success toast
 */
export const showSuccess = (message: string) => {
  toast.success(message);
};

/**
 * Show error toast
 */
export const showError = (message: string) => {
  toast.error(message);
};

/**
 * Show loading toast
 */
export const showLoading = (message: string) => {
  return toast.loading(message);
};

/**
 * Dismiss toast
 */
export const dismissToast = (toastId: string) => {
  toast.dismiss(toastId);
};

/**
 * Show confirmation dialog using toast
 * Returns promise that resolves to true if confirmed, false if cancelled
 */
export const showConfirm = (message: string, title?: string): Promise<boolean> => {
  return new Promise((resolve) => {
    toast(
      (t) => (
        <div className="flex flex-col gap-3">
          {title && (
            <div className="font-semibold text-base">{title}</div>
          )}
          <div className="text-sm text-white/80">{message}</div>
          <div className="flex gap-2 justify-end mt-2">
            <button
              onClick={() => {
                toast.dismiss(t.id);
                resolve(false);
              }}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-medium transition-colors"
            >
              Batal
            </button>
            <button
              onClick={() => {
                toast.dismiss(t.id);
                resolve(true);
              }}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-medium transition-colors"
            >
              Ya, Lanjutkan
            </button>
          </div>
        </div>
      ),
      {
        duration: Infinity,
        style: {
          maxWidth: '500px',
          padding: '20px',
        },
      }
    );
  });
};

/**
 * Show warning toast
 */
export const showWarning = (message: string) => {
  toast(message, {
    icon: '⚠️',
    style: {
      border: '1px solid rgba(251, 191, 36, 0.3)',
      background: 'rgba(251, 191, 36, 0.1)',
    },
  });
};

/**
 * Show info toast
 */
export const showInfo = (message: string) => {
  toast(message, {
    icon: 'ℹ️',
    style: {
      border: '1px solid rgba(59, 130, 246, 0.3)',
      background: 'rgba(59, 130, 246, 0.1)',
    },
  });
};
