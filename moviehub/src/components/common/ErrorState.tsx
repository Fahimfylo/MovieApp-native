import React from 'react';
import { AlertCircle } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { Button } from './Button';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Unable to load content',
  message = 'The requested film stream is temporarily unavailable. Check your connection or retry.',
  onRetry,
  className = '',
}) => {
  const { tokens } = useTheme();

  return (
    <div
      style={{
        backgroundColor: tokens.surface,
        borderColor: tokens.border,
      }}
      className={`rounded-[20px] border p-8 text-center flex flex-col items-center justify-center max-w-md mx-auto my-6 ${className}`}
    >
      <div
        style={{
          backgroundColor: 'rgba(232, 96, 76, 0.1)',
          borderColor: 'rgba(232, 96, 76, 0.25)',
          color: tokens.danger,
        }}
        className="w-14 h-14 rounded-full border flex items-center justify-center mb-4"
      >
        <AlertCircle size={24} />
      </div>

      <h3
        style={{ color: tokens.textPrimary }}
        className="font-display text-lg font-bold mb-2"
      >
        {title}
      </h3>

      <p
        style={{ color: tokens.textSecondary }}
        className="text-sm leading-relaxed mb-6"
      >
        {message}
      </p>

      {onRetry && (
        <Button variant="secondary" size="md" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  );
};
