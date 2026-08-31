import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useTheme } from '../../context/ThemeContext';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useApp();
  const { tokens, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <div className="fixed bottom-20 sm:bottom-8 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2 pointer-events-none w-full max-w-sm px-4">
      <AnimatePresence>
        {toasts.map((toast) => {
          let icon = <Info size={16} className="text-[#E8B34D] flex-shrink-0" />;
          if (toast.type === 'success') {
            icon = <CheckCircle2 size={16} className="text-[#5FBF8A] flex-shrink-0" />;
          } else if (toast.type === 'warning') {
            icon = <AlertTriangle size={16} className="text-[#E0A63E] flex-shrink-0" />;
          } else if (toast.type === 'danger') {
            icon = <AlertCircle size={16} className="text-[#E8604C] flex-shrink-0" />;
          }

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              style={{
                backgroundColor: isDark ? 'rgba(27, 32, 45, 0.96)' : 'rgba(243, 241, 234, 0.96)',
                borderColor: tokens.border,
                color: tokens.textPrimary,
              }}
              className="pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-full border shadow-2xl backdrop-blur-md w-full max-w-xs text-xs sm:text-sm font-medium select-none"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {icon}
                <span className="truncate">{toast.message}</span>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="opacity-60 hover:opacity-100 transition-opacity p-0.5"
              >
                <X size={14} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
