import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRootNavigation } from '../../../navigation/hooks';
import { useApp } from '../../../context/AppContext';
import { useTheme } from '../../../context/ThemeContext';

export const ProfileScreen: React.FC = () => {
  const { currentUser, logout } = useApp();
  const navigation = useRootNavigation();
  const { tokens, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const stats = [
    { label: 'Films Watched', value: currentUser?.stats.moviesWatched || 0 },
    { label: 'Watchlist Saved', value: currentUser?.stats.watchlistCount || 0 },
    { label: 'Parties Hosted', value: currentUser?.stats.partiesHosted || 0 },
    { label: 'Hours Streamed', value: currentUser?.stats.hoursWatched || 0 },
  ];

  const menuItems = [
    { icon: 'notifications-outline' as const, label: 'Notifications', onPress: () => navigation.navigate('notifications') },
    { icon: 'settings-outline' as const, label: 'Application Settings', onPress: () => navigation.navigate('settings') },
    { icon: 'download-outline' as const, label: 'Downloads', coming: true },
    { icon: 'shield-outline' as const, label: 'Privacy & Security' },
    { icon: 'help-circle-outline' as const, label: 'Help & Support' },
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: tokens.background }]} contentContainerStyle={styles.content}>
      {/* PROFILE CARD */}
      <View style={[styles.profileCard, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
        <View style={styles.avatarContainer}>
          <Image source={{ uri: currentUser?.avatarUrl }} style={styles.avatar} />
          <View style={[styles.proBadge, { backgroundColor: tokens.accent }]}>
            <Text style={styles.proText}>PRO</Text>
          </View>
        </View>
        <Text style={[styles.name, { color: tokens.textPrimary }]}>{currentUser?.name}</Text>
        <Text style={[styles.email, { color: tokens.textSecondary }]}>{currentUser?.email}</Text>

        <View style={styles.statsRow}>
          {stats.map((stat) => (
            <View key={stat.label} style={styles.statItem}>
              <Text style={[styles.statValue, { color: tokens.accent }]}>{stat.value}</Text>
              <Text style={[styles.statLabel, { color: tokens.textSecondary }]}>{stat.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* MENU */}
      <View style={[styles.menuCard, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
        {menuItems.map((item, idx) => (
          <TouchableOpacity
            key={item.label}
            style={[styles.menuItem, idx < menuItems.length - 1 && { borderBottomWidth: 1, borderBottomColor: tokens.border }]}
            onPress={item.onPress}
            disabled={item.coming}
          >
            <Ionicons name={item.icon} size={20} color={tokens.textSecondary} />
            <Text style={[styles.menuLabel, { color: item.coming ? tokens.textSecondary : tokens.textPrimary }]}>{item.label}</Text>
            {item.coming ? (
              <Text style={[styles.comingBadge, { color: tokens.accent, backgroundColor: `${tokens.accent}15` }]}>Soon</Text>
            ) : (
              <Ionicons name="chevron-forward" size={16} color={tokens.textSecondary} />
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* LOGOUT */}
      <TouchableOpacity style={[styles.logoutBtn, { borderColor: tokens.danger }]} onPress={logout}>
        <Ionicons name="log-out-outline" size={18} color={tokens.danger} />
        <Text style={[styles.logoutText, { color: tokens.danger }]}>Sign Out</Text>
      </TouchableOpacity>

      <Text style={[styles.version, { color: tokens.textSecondary }]}>MovieHub v1.0.0</Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 100 },
  profileCard: { padding: 24, borderRadius: 20, borderWidth: 1, alignItems: 'center', marginBottom: 16 },
  avatarContainer: { position: 'relative', marginBottom: 12 },
  avatar: { width: 80, height: 80, borderRadius: 40 },
  proBadge: { position: 'absolute', bottom: -2, right: -2, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8 },
  proText: { fontSize: 9, fontWeight: '800', color: '#0B0E14' },
  name: { fontSize: 20, fontWeight: '700' },
  email: { fontSize: 13, marginTop: 2 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', marginTop: 20 },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '800' },
  statLabel: { fontSize: 10, marginTop: 2, textAlign: 'center' },
  menuCard: { borderRadius: 16, borderWidth: 1, marginBottom: 16 },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
  menuLabel: { flex: 1, fontSize: 14, fontWeight: '500' },
  comingBadge: { fontSize: 10, fontWeight: '600', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14, borderRadius: 14, borderWidth: 1, marginBottom: 16 },
  logoutText: { fontSize: 14, fontWeight: '600' },
  version: { fontSize: 11, textAlign: 'center' },
});