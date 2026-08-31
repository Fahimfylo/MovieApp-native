import React from 'react';
import {
  ArrowLeft,
  Users,
  UserPlus,
  Sparkles,
  Info,
  CheckCheck,
  Bell,
  Trash2,
  ChevronRight,
} from 'lucide-react';
import { NotificationItem } from '../../../types';
import { useApp } from '../../../context/AppContext';
import { useTheme } from '../../../context/ThemeContext';
import { EmptyState } from '../../common/EmptyState';
import { Button } from '../../common/Button';

export const NotificationsScreen: React.FC = () => {
  const {
    notifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    goBack,
    navigate,
    joinWatchParty,
  } = useApp();

  const { tokens, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const todayNotifications = notifications.filter((n) => n.group === 'today');
  const earlierNotifications = notifications.filter((n) => n.group === 'earlier');

  const getIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'party_invite':
        return <Users size={16} className="text-[#E8B34D]" />;
      case 'friend_joined':
        return <UserPlus size={16} className="text-[#5FBF8A]" />;
      case 'recommendation':
        return <Sparkles size={16} className="text-[#E8B34D]" />;
      case 'system':
      default:
        return <Info size={16} className="text-[#8B92A5]" />;
    }
  };

  const handleNotificationClick = (item: NotificationItem) => {
    markNotificationAsRead(item.id);
    if (item.actionData) {
      if (item.actionData.type === 'open_party') {
        joinWatchParty(item.actionData.targetId);
      } else if (item.actionData.type === 'open_movie') {
        navigate({ name: 'movie_details', movieId: item.actionData.targetId });
      }
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-6 pb-24">
      {/* Top Header */}
      <div className="flex items-center justify-between">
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
              Notifications
            </h1>
            <p style={{ color: tokens.textSecondary }} className="text-xs">
              Screening invitations & film alerts
            </p>
          </div>
        </div>

        {notifications.some((n) => !n.isRead) && (
          <button
            onClick={markAllNotificationsAsRead}
            style={{ color: tokens.accent }}
            className="text-xs font-semibold hover:underline flex items-center gap-1.5"
          >
            <CheckCheck size={14} />
            <span>Mark all read</span>
          </button>
        )}
      </div>

      {notifications.length > 0 ? (
        <div className="space-y-6">
          {/* Today Group */}
          {todayNotifications.length > 0 && (
            <div className="space-y-3">
              <h3 style={{ color: tokens.textSecondary }} className="text-xs font-semibold uppercase tracking-wider">
                Today
              </h3>
              <div
                style={{
                  backgroundColor: tokens.surface,
                  borderColor: tokens.border,
                }}
                className="rounded-[22px] border overflow-hidden divide-y divide-white/5"
              >
                {todayNotifications.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleNotificationClick(item)}
                    className="p-4 flex items-start justify-between gap-3.5 hover:bg-white/[0.02] cursor-pointer transition-colors"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div
                        style={{
                          backgroundColor: isDark ? 'rgba(232, 179, 77, 0.1)' : 'rgba(196, 135, 42, 0.1)',
                        }}
                        className="p-2.5 rounded-xl flex-shrink-0 mt-0.5"
                      >
                        {getIcon(item.type)}
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <h4 style={{ color: tokens.textPrimary }} className="text-sm font-bold truncate">
                            {item.title}
                          </h4>
                          {!item.isRead && (
                            <span
                              style={{ backgroundColor: tokens.accent }}
                              className="w-2 h-2 rounded-full flex-shrink-0"
                            />
                          )}
                        </div>
                        <p style={{ color: tokens.textSecondary }} className="text-xs leading-relaxed">
                          {item.message}
                        </p>
                        <span style={{ color: tokens.textSecondary }} className="text-[10px] font-mono-code block pt-1">
                          {item.timestamp}
                        </span>
                      </div>
                    </div>

                    <ChevronRight size={16} style={{ color: tokens.textSecondary }} className="flex-shrink-0 mt-2" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Earlier Group */}
          {earlierNotifications.length > 0 && (
            <div className="space-y-3">
              <h3 style={{ color: tokens.textSecondary }} className="text-xs font-semibold uppercase tracking-wider">
                Earlier
              </h3>
              <div
                style={{
                  backgroundColor: tokens.surface,
                  borderColor: tokens.border,
                }}
                className="rounded-[22px] border overflow-hidden divide-y divide-white/5"
              >
                {earlierNotifications.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleNotificationClick(item)}
                    className="p-4 flex items-start justify-between gap-3.5 hover:bg-white/[0.02] cursor-pointer transition-colors opacity-85"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div
                        style={{
                          backgroundColor: isDark ? 'rgba(232, 179, 77, 0.1)' : 'rgba(196, 135, 42, 0.1)',
                        }}
                        className="p-2.5 rounded-xl flex-shrink-0 mt-0.5"
                      >
                        {getIcon(item.type)}
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <h4 style={{ color: tokens.textPrimary }} className="text-sm font-bold truncate">
                            {item.title}
                          </h4>
                          {!item.isRead && (
                            <span
                              style={{ backgroundColor: tokens.accent }}
                              className="w-2 h-2 rounded-full flex-shrink-0"
                            />
                          )}
                        </div>
                        <p style={{ color: tokens.textSecondary }} className="text-xs leading-relaxed">
                          {item.message}
                        </p>
                        <span style={{ color: tokens.textSecondary }} className="text-[10px] font-mono-code block pt-1">
                          {item.timestamp}
                        </span>
                      </div>
                    </div>

                    <ChevronRight size={16} style={{ color: tokens.textSecondary }} className="flex-shrink-0 mt-2" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <EmptyState
          icon={<Bell size={28} />}
          title="You're all caught up"
          description="New watch party invites and restored release notifications will appear here."
        />
      )}
    </div>
  );
};
