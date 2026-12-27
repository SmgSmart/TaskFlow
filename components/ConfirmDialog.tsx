"use client";

import { useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  isOpen,
  title,
  description,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  isLoading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    cancelButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isLoading) {
        onCancel();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isLoading, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-description"
    >
      <div
        className="fixed inset-0 bg-black/25 backdrop-blur-sm transition-opacity dark:bg-black/60"
        onClick={() => {
          if (!isLoading) onCancel();
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-[340px] rounded-2xl border border-black/[0.08] bg-white/95 p-5 text-center shadow-[0_20px_50px_rgba(0,0,0,0.18)] backdrop-blur-xl dark:border-white/[0.12] dark:bg-[#2C2C2E]/95">
        <h2
          id="confirm-dialog-title"
          className="text-[16px] font-semibold tracking-[-0.01em] text-apple-label dark:text-[#F5F5F7]"
        >
          {title}
        </h2>
        <p
          id="confirm-dialog-description"
          className="mt-1.5 text-[13px] leading-relaxed text-apple-secondary dark:text-[#98989D]"
        >
          {description}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button
            ref={cancelButtonRef}
            type="button"
            disabled={isLoading}
            onClick={onCancel}
            className="rounded-[10px] bg-apple-grouped px-3.5 py-2 text-[14px] font-medium text-apple-label transition-colors hover:bg-black/[0.09] focus:outline-none focus:ring-2 focus:ring-apple-blue focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#3A3A3C] dark:text-[#F5F5F7] dark:hover:bg-[#48484A]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={onConfirm}
            className="flex items-center justify-center gap-1.5 rounded-[10px] bg-apple-red px-3.5 py-2 text-[14px] font-semibold text-white transition-opacity hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-apple-red focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#FF453A]"
          >
            {isLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
