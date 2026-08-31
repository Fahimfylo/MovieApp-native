import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRootNavigation } from '../../../navigation/hooks';
import { useApp } from '../../../context/AppContext';
import { useTheme } from '../../../context/ThemeContext';
import { Button } from '../../common/Button';

export const NotificationsScreen: React.FC = () => {
  const { notifications, markNotificationAsRead, markAllNotificationsAsRead, unreadNotificationCount } = useApp();
  const navigation = useRootNavigation();
  const { tokens } = useTheme();

  const todayNotifs = notifications.filter((n) => n.group === 'today');
  const earlierNotifs = notifications.filter((n) => n.group === 'earlier');

  const getIcon = (type: string) => {
    switch (type) {
      case 'party_invite': return 'people';
      case 'friend_joined': return 'person-add';
      case 'recommendation': return 'sparkles';
      default: return 'information-circle';
    }
  };

  const renderNotif = (notif: any) => (
    <TouchableOpacity
      key={notif.id}
      style={[styles.notifItem, { backgroundColor: notif.isRead ? 'transparent' : `${tokens.accent}08`, borderColor: tokens.border }]}
      onPress={() => {
        markNotificationAsRead(notif.id);
        if (notif.actionData?.type === 'open_movie') navigation.navigate('movie_details', { movieId: notif.actionData.targetId });
      }}
    >
      <View style={[styles.notifIcon, { backgroundColor: `${tokens.accent}15` }]}>
        <Ionicons name={getIcon(notif.type) as any} size={18} color={tokens.accent} />
      </View>
      <View style={styles.notifContent}>
        <Text style={[styles.notifTitle, { color: tokens.textPrimary }]}>{notif.title}</Text>
        <Text style={[styles.notifMsg, { color: tokens.textSecondary }]} numberOfLines={2}>{notif.message}</Text>
        <Text style={[styles.notifTime, { color: tokens.textSecondary }]}>{notif.timestamp}</Text>
      </View>
      {!notif.isRead && <View style={[styles.unreadDot, { backgroundColor: tokens.accent }]} />}
    </TouchableOpacity>
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: tokens.background }]} contentContainerStyle={styles.content}>
      {unreadNotificationCount > 0 && (
        <Button variant="secondary" size="sm" fullWidth onPress={markAllNotificationsAsRead} style={{ marginBottom: 16 }}>
          Mark All as Read ({unreadNotificationCount})
        </Button>
      )}

      {todayNotifs.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: tokens.textPrimary }]}>Today</Text>
          {todayNotifs.map(renderNotif)}
        </View>
      )}

      {earlierNotifs.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: tokens.textPrimary }]}>Earlier</Text>
          {earlierNotifs.map(renderNotif)}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 100 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 10 },
  notifItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 12, borderRadius: 14, borderWidth: 1, marginBottom: 8 },
  notifIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  notifContent: { flex: 1 },
  notifTitle: { fontSize: 13, fontWeight: '700' },
  notifMsg: { fontSize: 12, marginTop: 2, lineHeight: 16 },
  notifTime: { fontSize: 10, marginTop: 4 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, marginTop: 4 },
});
