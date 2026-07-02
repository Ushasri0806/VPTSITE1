import React, { useEffect } from "react";
import { useApp, ToastMessage } from "./AppContext";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle, AlertCircle, Info, AlertTriangle, X } from "lucide-react";

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useApp();

  return (
    <div id="toast-container" className="fixed top-5 right-5 z-50 flex flex-col gap-3 w-full max-w-sm pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <ToastCard key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
        ))}
      </AnimatePresence>
    </div>
  );
};

const ToastCard: React.FC<{ toast: ToastMessage; onClose: () => void }> = ({ toast, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 5000); // Auto close after 5s
    return () => clearTimeout(timer);
  }, [onClose]);

  const config = {
    success: {
      icon: <CheckCircle className="w-5 h-5 text-emerald-500" />,
      bg: "bg-emerald-50 border-emerald-100 dark:bg-emerald-950/30 dark:border-emerald-900/40",
      text: "text-emerald-800 dark:text-emerald-200"
    },
    error: {
      icon: <AlertCircle className="w-5 h-5 text-rose-500" />,
      bg: "bg-rose-50 border-rose-100 dark:bg-rose-950/30 dark:border-rose-900/40",
      text: "text-rose-800 dark:text-rose-200"
    },
    warning: {
      icon: <AlertTriangle className="w-5 h-5 text-amber-500" />,
      bg: "bg-amber-50 border-amber-100 dark:bg-amber-950/30 dark:border-amber-900/40",
      text: "text-amber-800 dark:text-amber-200"
    },
    info: {
      icon: <Info className="w-5 h-5 text-blue-500" />,
      bg: "bg-blue-50 border-blue-100 dark:bg-blue-950/30 dark:border-blue-900/40",
      text: "text-blue-800 dark:text-blue-200"
    }
  }[toast.type];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
      className={`pointer-events-auto flex gap-3 p-4 rounded-xl border shadow-lg backdrop-blur-md ${config.bg} transition-all duration-300`}
    >
      <div className="flex-shrink-0 mt-0.5">{config.icon}</div>
      <div className="flex-grow">
        <h4 className={`text-sm font-semibold tracking-wide ${config.text}`}>{toast.title}</h4>
        {toast.description && (
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-normal leading-relaxed">
            {toast.description}
          </p>
        )}
      </div>
      <button
        onClick={onClose}
        className="flex-shrink-0 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 self-start transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  );
};
