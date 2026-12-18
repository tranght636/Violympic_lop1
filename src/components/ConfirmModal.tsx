import { AlertCircle } from "lucide-react";

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  cancelLabel: string;
  confirmLabel: string;
  confirmTone?: "primary" | "danger";
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmModal({
  isOpen,
  title,
  message,
  cancelLabel,
  confirmLabel,
  confirmTone = "primary",
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  if (!isOpen) return null;

  const confirmClasses =
    confirmTone === "danger"
      ? "bg-rose-600 hover:bg-rose-700 text-white"
      : "bg-emerald-600 hover:bg-emerald-700 text-white";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 backdrop-blur-xs sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:p-6">
        <div className="mb-3.5 flex items-center gap-3 sm:mb-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 sm:h-11 sm:w-11">
            <AlertCircle className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <h3 id="confirm-modal-title" className="text-lg font-extrabold text-slate-900 sm:text-xl">
            {title}
          </h3>
        </div>

        <p className="mb-5 text-sm font-medium leading-relaxed text-slate-600 sm:mb-6 sm:text-base">{message}</p>

        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="btn-tactile min-h-11 w-full rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 sm:w-auto"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`btn-tactile min-h-11 w-full rounded-xl px-5 py-2.5 text-sm font-bold whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 sm:w-auto ${confirmClasses}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
