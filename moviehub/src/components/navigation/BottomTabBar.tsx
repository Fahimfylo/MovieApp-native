import React from 'react';
import { motion } from 'motion/react';
import { Home, Compass, Search, Bookmark, Users, User } from 'lucide-react';
import { ActiveTab } from '../../types';
import { useApp } from '../../context/AppContext';
import { useTheme } from '../../context/ThemeContext';

interface TabItem {
  id: ActiveTab;
  label: string;
  icon: React.ComponentType<{ size: number; className?: string; strokeWidth?: number }>;
}

const TABS: TabItem[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'watchlist', label: 'Watchlist', icon: Bookmark },
  { id: 'parties', label: 'Parties', icon: Users },
  { id: 'profile', label: 'Profile', icon: User },
];

interface BottomTabBarProps {
  activeTab: ActiveTab;
}

export const BottomTabBar: React.FC<BottomTabBarProps> = ({ activeTab }) => {
  const { setActiveTab } = useApp();
  const { tokens, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <nav
      style={{
        backgroundColor: isDark ? 'rgba(19, 23, 34, 0.92)' : 'rgba(255, 255, 255, 0.92)',
        borderColor: tokens.border,
      }}
      className="fixed bottom-0 inset-x-0 z-40 backdrop-blur-lg border-t pb-[env(safe-area-inset-bottom)] transition-colors select-none"
    >
      <div className="max-w-md mx-auto px-2 py-1.5 flex items-center justify-around">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="relative flex flex-col items-center justify-center py-1.5 px-3 min-w-[52px] min-h-[46px] rounded-xl transition-all cursor-pointer"
            >
              {/* Active Glow Capsule */}
              {isActive && (
                <motion.div
                  layoutId="activeTabBadge"
                  style={{
                    backgroundColor: isDark ? 'rgba(232, 179, 77, 0.12)' : 'rgba(196, 135, 42, 0.12)',
                    borderColor: 'rgba(232, 179, 77, 0.25)',
                  }}
                  className="absolute inset-0 rounded-xl border"
                  transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                />
              )}

              <div className="relative z-10 flex flex-col items-center gap-1">
                <Icon
                  size={19}
                  strokeWidth={isActive ? 2.5 : 1.8}
                  className="transition-colors"
                  style={{
                    color: isActive ? tokens.accent : tokens.textSecondary,
                  }}
                />
                <span
                  style={{
                    color: isActive ? tokens.accent : tokens.textSecondary,
                    fontWeight: isActive ? 700 : 500,
                  }}
                  className="text-[10px] tracking-tight transition-colors"
                >
                  {tab.label}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
