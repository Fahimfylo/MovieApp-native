import React from 'react';
import { Film } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { Button } from './Button';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}) => {
  const { tokens, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <div
      style={{
        backgroundColor: tokens.surface,
        borderColor: tokens.border,
      }}
      className={`rounded-[20px] border p-8 sm:p-12 text-center flex flex-col items-center justify-center max-w-md mx-auto my-6 ${className}`}
    >
      <div
        style={{
          backgroundColor: isDark ? 'rgba(232, 179, 77, 0.08)' : 'rgba(196, 135, 42, 0.1)',
          borderColor: tokens.border,
          color: tokens.accent,
        }}
        className="w-16 h-16 rounded-full border flex items-center justify-center mb-4"
      >
        {icon || <Film size={28} />}
      </div>

      <h3
        style={{ color: tokens.textPrimary }}
        className="font-display text-xl font-bold mb-2 tracking-tight"
      >
        {title}
      </h3>

      <p
        style={{ color: tokens.textSecondary }}
        className="text-sm leading-relaxed max-w-xs mb-6"
      >
        {description}
      </p>

      {actionLabel && onAction && (
        <Button variant="primary" size="md" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
