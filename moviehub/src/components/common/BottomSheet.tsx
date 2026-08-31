import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  maxHeight?: string;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  isOpen,
  onClose,
  title,
  children,
  maxHeight = 'max-h-[85vh]',
}) => {
  const { tokens, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  // Prevent background scrolling when sheet is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />

          {/* Sheet Container */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.25, ease: [0.25, 1, 0.5, 1] }}
            style={{
              backgroundColor: tokens.surfaceElevated,
              borderColor: tokens.border,
            }}
            className={`relative w-full max-w-lg rounded-t-[28px] sm:rounded-[28px] border overflow-hidden flex flex-col ${maxHeight} shadow-2xl z-10`}
          >
            {/* Grab Bar Handle */}
            <div className="pt-3 pb-1 flex justify-center cursor-grab active:cursor-grabbing">
              <div
                style={{ backgroundColor: tokens.border }}
                className="w-12 h-1.5 rounded-full"
              />
            </div>

            {/* Header */}
            {title && (
              <div
                style={{ borderColor: tokens.border }}
                className="flex items-center justify-between px-6 py-3 border-b"
              >
                <h3
                  style={{ color: tokens.textPrimary }}
                  className="font-display text-lg font-bold"
                >
                  {title}
                </h3>
                <button
                  onClick={onClose}
                  style={{
                    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
                    color: tokens.textSecondary,
                  }}
                  className="p-1.5 rounded-full hover:opacity-100 transition-opacity"
                >
                  <X size={16} />
                </button>
              </div>
            )}

            {/* Content Body */}
            <div className="p-6 overflow-y-auto no-scrollbar flex-1">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
