import React from 'react';
import { Bell, Search, Sun, Moon, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useTheme } from '../../context/ThemeContext';

export const HeaderBar: React.FC = () => {
  const { navigate, unreadNotificationCount, setActiveTab, currentRoute } = useApp();
  const { tokens, resolvedTheme, toggleTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const isTabScreen = currentRoute.name === 'tabs';

  return (
    <header
      style={{
        backgroundColor: isDark ? 'rgba(11, 14, 20, 0.85)' : 'rgba(250, 249, 246, 0.85)',
        borderColor: tokens.border,
      }}
      className="sticky top-0 z-40 w-full backdrop-blur-md border-b transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Brand Logo / Wordmark */}
        <div
          onClick={() => {
            if (isTabScreen) {
              setActiveTab('home');
            } else {
              navigate({ name: 'tabs', activeTab: 'home' });
            }
          }}
          className="flex items-center gap-2.5 cursor-pointer group select-none"
        >
          {/* Custom Cinematic Film Reel Icon */}
          <div
            style={{
              backgroundColor: tokens.surfaceElevated,
              borderColor: tokens.border,
            }}
            className="w-9 h-9 rounded-xl border flex items-center justify-center relative overflow-hidden group-hover:scale-105 transition-transform"
          >
            <div
              style={{ backgroundColor: tokens.accent }}
              className="w-2.5 h-2.5 rounded-full"
            />
            <div
              style={{ borderColor: tokens.accent }}
              className="absolute inset-1 rounded-lg border border-dashed opacity-40 animate-[spin_16s_linear_infinite]"
            />
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <span
                style={{ color: tokens.textPrimary }}
                className="font-display text-xl font-extrabold tracking-tight leading-none"
              >
                MovieHub
              </span>
              <span
                style={{
                  backgroundColor: isDark ? 'rgba(232, 179, 77, 0.15)' : 'rgba(196, 135, 42, 0.15)',
                  color: tokens.accent,
                }}
                className="text-[9px] font-mono-code font-bold uppercase tracking-widest px-1.5 py-0.5 rounded-full"
              >
                Cinema
              </span>
            </div>
          </div>
        </div>

        {/* Action icons right side */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Quick Search Shortcut button (if not already in search tab) */}
          <button
            onClick={() => setActiveTab('search')}
            style={{
              backgroundColor: isDark ? 'rgba(19, 23, 34, 0.6)' : 'rgba(255, 255, 255, 0.8)',
              borderColor: tokens.border,
              color: tokens.textSecondary,
            }}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs hover:border-[#E8B34D] transition-colors"
          >
            <Search size={14} />
            <span>Search films, directors...</span>
            <kbd
              style={{ backgroundColor: tokens.border }}
              className="px-1.5 py-0.5 rounded text-[10px] font-mono-code font-semibold opacity-70"
            >
              /
            </kbd>
          </button>

          {/* Theme Switcher */}
          <button
            onClick={toggleTheme}
            style={{
              backgroundColor: tokens.surface,
              borderColor: tokens.border,
              color: tokens.accent,
            }}
            className="p-2 rounded-full border hover:scale-105 transition-all"
            title={`Switch to ${isDark ? 'Light' : 'Dark'} Mode`}
          >
            {isDark ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          {/* Notifications button */}
          <button
            onClick={() => navigate({ name: 'notifications' })}
            style={{
              backgroundColor: tokens.surface,
              borderColor: tokens.border,
              color: tokens.textPrimary,
            }}
            className="p-2 rounded-full border relative hover:scale-105 transition-all"
            title="Notifications"
          >
            <Bell size={17} />
            {unreadNotificationCount > 0 && (
              <span
                style={{ backgroundColor: tokens.accent }}
                className="absolute top-1 right-1 w-2 h-2 rounded-full ring-2 ring-[#0B0E14]"
              />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
