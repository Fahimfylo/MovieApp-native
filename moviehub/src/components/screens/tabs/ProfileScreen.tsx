import React, { useState } from 'react';
import {
  User as UserIcon,
  Film,
  Bookmark,
  Users,
  Clock,
  Bell,
  Settings as SettingsIcon,
  HelpCircle,
  Download,
  LogOut,
  ChevronRight,
  Shield,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { useTheme } from '../../../context/ThemeContext';
import { BottomSheet } from '../../common/BottomSheet';
import { Button } from '../../common/Button';

export const ProfileScreen: React.FC = () => {
  const { currentUser, logout, navigate, watchlistIds } = useApp();
  const { tokens, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  if (!currentUser) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6 pb-24">
      {/* 1. PROFILE HEADER CARD */}
      <div
        style={{
          backgroundColor: tokens.surfaceElevated,
          borderColor: tokens.border,
        }}
        className="p-6 sm:p-8 rounded-[28px] border relative overflow-hidden shadow-xl"
      >
        {/* Ambient Top Glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#E8B34D]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-center gap-5 relative z-10 text-center sm:text-left">
          {/* Avatar with gold border ring */}
          <div className="relative">
            <img
              src={currentUser.avatarUrl}
              alt={currentUser.name}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover ring-4 ring-[#E8B34D]/30 shadow-xl"
            />
            <div
              style={{ backgroundColor: tokens.accent, color: isDark ? '#0B0E14' : '#FFFFFF' }}
              className="absolute -bottom-1 -right-1 p-1.5 rounded-full shadow-md text-[10px] font-mono-code font-bold"
            >
              PRO
            </div>
          </div>

          <div className="flex-1 space-y-1">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <h2 style={{ color: tokens.textPrimary }} className="font-display text-2xl font-bold">
                {currentUser.name}
              </h2>
              <span
                style={{ backgroundColor: isDark ? 'rgba(232, 179, 77, 0.15)' : 'rgba(196, 135, 42, 0.15)', color: tokens.accent }}
                className="text-[10px] font-mono-code font-bold px-2 py-0.5 rounded-full"
              >
                Cinephile Club
              </span>
            </div>

            <p style={{ color: tokens.textSecondary }} className="text-xs font-mono-code">
              {currentUser.email}
            </p>

            <p style={{ color: tokens.textSecondary }} className="text-xs pt-1">
              Member since October 2024 • Passionate about German Expressionism & Neo-Noir
            </p>
          </div>
        </div>

        {/* 2. STATS ROW */}
        <div
          style={{ borderColor: tokens.border }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t"
        >
          {[
            { label: 'Films Watched', value: currentUser.stats.moviesWatched, icon: Film },
            { label: 'Watchlist Saved', value: watchlistIds.length || currentUser.stats.watchlistCount, icon: Bookmark },
            { label: 'Parties Hosted', value: currentUser.stats.partiesHosted, icon: Users },
            { label: 'Hours Streamed', value: `${currentUser.stats.hoursWatched}h`, icon: Clock },
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div
                key={i}
                style={{
                  backgroundColor: tokens.surface,
                  borderColor: tokens.border,
                }}
                className="p-3.5 rounded-2xl border text-center space-y-1"
              >
                <div className="flex justify-center text-[#E8B34D] mb-1">
                  <Icon size={16} />
                </div>
                <div style={{ color: tokens.textPrimary }} className="font-mono-code text-lg sm:text-xl font-bold">
                  {stat.value}
                </div>
                <div style={{ color: tokens.textSecondary }} className="text-[11px] font-medium">
                  {stat.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. SETTINGS & NAVIGATION LIST */}
      <div
        style={{
          backgroundColor: tokens.surface,
          borderColor: tokens.border,
        }}
        className="rounded-[24px] border overflow-hidden divide-y divide-white/5"
      >
        {[
          {
            title: 'Notifications & Party Alerts',
            subtitle: 'Manage screening invites and system updates',
            icon: Bell,
            onClick: () => navigate({ name: 'notifications' }),
          },
          {
            title: 'Application Settings',
            subtitle: 'Theme, playback preferences, audio & subtitles',
            icon: SettingsIcon,
            onClick: () => navigate({ name: 'settings' }),
          },
          {
            title: 'Offline Downloads',
            subtitle: 'Offline master downloads (Available in v2.0)',
            icon: Download,
            disabled: true,
          },
          {
            title: 'Privacy & Data Vault',
            subtitle: 'Encrypted watch history and account security',
            icon: Shield,
            onClick: () => navigate({ name: 'settings' }),
          },
          {
            title: 'Help & Cinematic Support',
            subtitle: 'Frequently asked questions and guides',
            icon: HelpCircle,
            onClick: () => window.open('https://github.com', '_blank'),
          },
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              onClick={!item.disabled ? item.onClick : undefined}
              className={`p-4 flex items-center justify-between gap-4 transition-colors ${
                item.disabled ? 'opacity-40 cursor-not-allowed' : 'hover:bg-white/[0.02] cursor-pointer'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div
                  style={{
                    backgroundColor: isDark ? 'rgba(232, 179, 77, 0.1)' : 'rgba(196, 135, 42, 0.1)',
                    color: tokens.accent,
                  }}
                  className="p-2.5 rounded-xl"
                >
                  <Icon size={18} />
                </div>
                <div>
                  <h4 style={{ color: tokens.textPrimary }} className="text-sm font-semibold">
                    {item.title}
                  </h4>
                  <p style={{ color: tokens.textSecondary }} className="text-xs">
                    {item.subtitle}
                  </p>
                </div>
              </div>

              {item.disabled ? (
                <span
                  style={{ backgroundColor: tokens.surfaceElevated, color: tokens.textSecondary }}
                  className="text-[10px] font-mono-code uppercase px-2 py-0.5 rounded-md"
                >
                  Coming Soon
                </span>
              ) : (
                <ChevronRight size={16} style={{ color: tokens.textSecondary }} />
              )}
            </div>
          );
        })}
      </div>

      {/* 4. DESTRUCTIVE LOG OUT ACTION */}
      <div className="pt-2">
        <Button
          variant="destructive"
          size="md"
          fullWidth
          icon={<LogOut size={16} />}
          onClick={() => setIsLogoutModalOpen(true)}
        >
          Log Out
        </Button>
      </div>

      {/* Logout Confirmation Bottom Sheet */}
      <BottomSheet
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        title="Confirm Log Out"
      >
        <div className="space-y-4 text-center">
          <p style={{ color: tokens.textSecondary }} className="text-sm">
            Are you sure you want to sign out of your MovieHub account? Your watchlists and party history will remain securely synced.
          </p>

          <div className="pt-2 flex gap-3">
            <Button
              variant="secondary"
              size="md"
              fullWidth
              onClick={() => setIsLogoutModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="md"
              fullWidth
              onClick={() => {
                setIsLogoutModalOpen(false);
                logout();
              }}
            >
              Log Out
            </Button>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
};
