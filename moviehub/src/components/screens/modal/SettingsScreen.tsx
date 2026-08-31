import React, { useState } from 'react';
import {
  ArrowLeft,
  Sun,
  Moon,
  Laptop,
  Check,
  Trash2,
  Shield,
  Film,
  Sparkles,
} from 'lucide-react';
import { ThemeMode } from '../../../types';
import { useApp } from '../../../context/AppContext';
import { useTheme } from '../../../context/ThemeContext';
import { Button } from '../../common/Button';

export const SettingsScreen: React.FC = () => {
  const { goBack, showToast, clearRecentSearches } = useApp();
  const { themeMode, setThemeMode, tokens, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const [autoplayTrailer, setAutoplayTrailer] = useState(true);
  const [cellularWarning, setCellularWarning] = useState(true);
  const [defaultQuality, setDefaultQuality] = useState('1080p');
  const [defaultSubtitles, setDefaultSubtitles] = useState('English [CC]');

  const handleClearCache = () => {
    showToast('Cleared 248.4 MB of cached video masters', 'success');
  };

  const handleClearHistory = () => {
    clearRecentSearches();
    showToast('Search history cleared', 'success');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-6 pb-24">
      {/* Top Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={goBack}
          style={{
            backgroundColor: tokens.surface,
            borderColor: tokens.border,
            color: tokens.textPrimary,
          }}
          className="p-2.5 rounded-full border hover:scale-105 transition-all"
          title="Go Back"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 style={{ color: tokens.textPrimary }} className="font-display text-2xl font-bold">
            Settings & Cinema Options
          </h1>
          <p style={{ color: tokens.textSecondary }} className="text-xs">
            Personalize your viewing environment and system preferences
          </p>
        </div>
      </div>

      {/* 1. APPEARANCE & THEME PICKER */}
      <section className="space-y-3">
        <h3 style={{ color: tokens.textSecondary }} className="text-xs font-semibold uppercase tracking-wider">
          Appearance & Aesthetic Theme
        </h3>

        <div
          style={{
            backgroundColor: tokens.surface,
            borderColor: tokens.border,
          }}
          className="p-4 rounded-[22px] border space-y-4"
        >
          <p style={{ color: tokens.textSecondary }} className="text-xs">
            Choose your preferred late-night cinema palette.
          </p>

          <div className="grid grid-cols-3 gap-3">
            {[
              { id: 'dark' as ThemeMode, label: 'Late-Night Dark', icon: Moon },
              { id: 'light' as ThemeMode, label: 'Boutique Light', icon: Sun },
              { id: 'system' as ThemeMode, label: 'System Default', icon: Laptop },
            ].map((mode) => {
              const isSelected = themeMode === mode.id;
              const Icon = mode.icon;
              return (
                <button
                  key={mode.id}
                  onClick={() => {
                    setThemeMode(mode.id);
                    showToast(`Theme changed to ${mode.label}`, 'default');
                  }}
                  style={{
                    backgroundColor: isSelected ? tokens.surfaceElevated : tokens.surface,
                    borderColor: isSelected ? tokens.accent : tokens.border,
                    color: isSelected ? tokens.accent : tokens.textPrimary,
                  }}
                  className="p-3.5 rounded-2xl border text-center space-y-2 hover:scale-102 transition-all flex flex-col items-center justify-center relative"
                >
                  <Icon size={20} />
                  <span className="text-xs font-semibold">{mode.label}</span>
                  {isSelected && (
                    <span
                      style={{ backgroundColor: tokens.accent, color: isDark ? '#0B0E14' : '#FFFFFF' }}
                      className="absolute top-2 right-2 w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold"
                    >
                      ✓
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. PLAYBACK PREFERENCES */}
      <section className="space-y-3">
        <h3 style={{ color: tokens.textSecondary }} className="text-xs font-semibold uppercase tracking-wider">
          Playback & Network
        </h3>

        <div
          style={{
            backgroundColor: tokens.surface,
            borderColor: tokens.border,
          }}
          className="rounded-[22px] border overflow-hidden divide-y divide-white/5"
        >
          <div className="p-4 flex items-center justify-between">
            <div>
              <h4 style={{ color: tokens.textPrimary }} className="text-sm font-semibold">
                Default Master Quality
              </h4>
              <p style={{ color: tokens.textSecondary }} className="text-xs">
                Preferred streaming bitrate for new videos
              </p>
            </div>
            <select
              value={defaultQuality}
              onChange={(e) => setDefaultQuality(e.target.value)}
              style={{
                backgroundColor: tokens.surfaceElevated,
                borderColor: tokens.border,
                color: tokens.textPrimary,
              }}
              className="px-3 py-1.5 rounded-xl border text-xs font-medium focus:outline-none"
            >
              <option value="Auto">Auto (Adaptive)</option>
              <option value="1080p">1080p (4K Master)</option>
              <option value="720p">720p HD</option>
              <option value="480p">480p SD</option>
            </select>
          </div>

          <div className="p-4 flex items-center justify-between">
            <div>
              <h4 style={{ color: tokens.textPrimary }} className="text-sm font-semibold">
                Autoplay Film Previews
              </h4>
              <p style={{ color: tokens.textSecondary }} className="text-xs">
                Automatically preview restored trailers in details view
              </p>
            </div>
            <input
              type="checkbox"
              checked={autoplayTrailer}
              onChange={(e) => setAutoplayTrailer(e.target.checked)}
              className="w-5 h-5 accent-[#E8B34D] cursor-pointer"
            />
          </div>

          <div className="p-4 flex items-center justify-between">
            <div>
              <h4 style={{ color: tokens.textPrimary }} className="text-sm font-semibold">
                Cellular Data Warning
              </h4>
              <p style={{ color: tokens.textSecondary }} className="text-xs">
                Warn before streaming 4K Dolby Atmos content on cellular data
              </p>
            </div>
            <input
              type="checkbox"
              checked={cellularWarning}
              onChange={(e) => setCellularWarning(e.target.checked)}
              className="w-5 h-5 accent-[#E8B34D] cursor-pointer"
            />
          </div>
        </div>
      </section>

      {/* 3. AUDIO & SUBTITLE DEFAULTS */}
      <section className="space-y-3">
        <h3 style={{ color: tokens.textSecondary }} className="text-xs font-semibold uppercase tracking-wider">
          Audio & Subtitles
        </h3>

        <div
          style={{
            backgroundColor: tokens.surface,
            borderColor: tokens.border,
          }}
          className="rounded-[22px] border overflow-hidden divide-y divide-white/5"
        >
          <div className="p-4 flex items-center justify-between">
            <div>
              <h4 style={{ color: tokens.textPrimary }} className="text-sm font-semibold">
                Default Subtitles
              </h4>
              <p style={{ color: tokens.textSecondary }} className="text-xs">
                Language loaded on first playback
              </p>
            </div>
            <select
              value={defaultSubtitles}
              onChange={(e) => setDefaultSubtitles(e.target.value)}
              style={{
                backgroundColor: tokens.surfaceElevated,
                borderColor: tokens.border,
                color: tokens.textPrimary,
              }}
              className="px-3 py-1.5 rounded-xl border text-xs font-medium focus:outline-none"
            >
              <option value="English [CC]">English [CC]</option>
              <option value="বাংলা">বাংলা (Bengali)</option>
              <option value="Español">Español</option>
              <option value="Off">Off</option>
            </select>
          </div>
        </div>
      </section>

      {/* 4. PRIVACY & CACHE */}
      <section className="space-y-3">
        <h3 style={{ color: tokens.textSecondary }} className="text-xs font-semibold uppercase tracking-wider">
          Storage & Privacy
        </h3>

        <div
          style={{
            backgroundColor: tokens.surface,
            borderColor: tokens.border,
          }}
          className="p-4 rounded-[22px] border space-y-3"
        >
          <div className="flex items-center justify-between">
            <div>
              <h4 style={{ color: tokens.textPrimary }} className="text-sm font-semibold">
                Clear Cached Media Assets
              </h4>
              <p style={{ color: tokens.textSecondary }} className="text-xs">
                248.4 MB temporary offline cache
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={handleClearCache}>
              Clear Cache
            </Button>
          </div>

          <div
            style={{ borderColor: tokens.border }}
            className="pt-3 border-t flex items-center justify-between"
          >
            <div>
              <h4 style={{ color: tokens.textPrimary }} className="text-sm font-semibold">
                Search & Watch History
              </h4>
              <p style={{ color: tokens.textSecondary }} className="text-xs">
                Delete search suggestions from local device
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={handleClearHistory}>
              Clear History
            </Button>
          </div>
        </div>
      </section>

      {/* 5. ABOUT & VERSION */}
      <section className="text-center pt-4 space-y-1">
        <p style={{ color: tokens.textPrimary }} className="font-display text-sm font-bold">
          MovieHub Cinema Platform
        </p>
        <p style={{ color: tokens.textSecondary }} className="text-xs font-mono-code">
          v1.4.2-cinema • Build 2026.08.30
        </p>
        <p style={{ color: tokens.textSecondary }} className="text-[11px]">
          Crafted with passion for cinema archivists & synchronous audiences.
        </p>
      </section>
    </div>
  );
};
