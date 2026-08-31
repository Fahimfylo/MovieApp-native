import React from 'react';
import { useTheme } from '../../context/ThemeContext';

interface SprocketDividerProps {
  className?: string;
  count?: number;
}

/**
 * Signature 35mm film perforation sprocket pattern divider.
 * Designed with calm, restrained elegance — thin repeating rounded rectangles.
 */
export const SprocketDivider: React.FC<SprocketDividerProps> = ({ className = '', count = 24 }) => {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <div
      className={`w-full flex items-center justify-between overflow-hidden select-none py-1.5 opacity-60 ${className}`}
      aria-hidden="true"
    >
      <div className="flex items-center space-x-2.5 w-full justify-around px-2">
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            className="h-2 w-3.5 rounded-[2px] transition-colors"
            style={{
              backgroundColor: isDark ? '#262B3A' : '#E5E2D9',
              border: `1px solid ${isDark ? 'rgba(232, 179, 77, 0.15)' : 'rgba(196, 135, 42, 0.15)'}`,
            }}
          />
        ))}
      </div>
    </div>
  );
};
