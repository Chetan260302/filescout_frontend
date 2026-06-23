import React from "react";
import { AlertTriangle, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: "danger" | "info" | "warning";
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  type = "danger",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const colorMap = {
    danger: {
      bg: "bg-rose-50 border-rose-100",
      text: "text-rose-650",
      button: "bg-rose-600 hover:bg-rose-700 focus:ring-rose-500/20 text-white",
      iconBg: "bg-rose-100/80 text-rose-600",
    },
    warning: {
      bg: "bg-amber-50 border-amber-100",
      text: "text-amber-650",
      button: "bg-amber-600 hover:bg-amber-700 focus:ring-amber-500/20 text-white",
      iconBg: "bg-amber-100/80 text-amber-600",
    },
    info: {
      bg: "bg-blue-50 border-blue-100",
      text: "text-blue-650",
      button: "bg-blue-600 hover:bg-blue-700 focus:ring-blue-500/20 text-white",
      iconBg: "bg-blue-100/80 text-blue-600",
    },
  };

  const colors = colorMap[type];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
          />

          {/* Dialog Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", duration: 0.3 }}
            className="relative w-full max-w-sm bg-white border border-slate-200/85 rounded-3xl p-6 shadow-2xl flex flex-col gap-4 z-10"
            role="dialog"
            aria-modal="true"
          >
            {/* Header / Icon */}
            <div className="flex items-start gap-4">
              <div className={`p-2.5 rounded-2xl ${colors.iconBg} flex-shrink-0`}>
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="text-sm font-bold text-slate-900 font-display">
                  {title}
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed font-sans">
                  {message}
                </p>
              </div>
              <button
                onClick={onCancel}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-650 hover:bg-slate-50 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-2.5 mt-2">
              <button
                onClick={onCancel}
                className="px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[10px] font-semibold text-slate-650 cursor-pointer transition-colors"
              >
                {cancelText}
              </button>
              <button
                onClick={onConfirm}
                className={`px-3.5 py-2 rounded-xl text-[10px] font-semibold transition-all shadow-md shadow-black/5 cursor-pointer ${colors.button}`}
              >
                {confirmText}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
