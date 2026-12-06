import { useRentalStore } from '../../store/useRentalStore';

export function ToastNotice() {
  const { toastMessage } = useRentalStore();

  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-8 left-1/2 z-50 -translate-x-1/2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-on-primary shadow-[0_8px_24px_rgba(24,24,24,0.16)] transition-all duration-150"
    >
      {toastMessage}
    </div>
  );
}
