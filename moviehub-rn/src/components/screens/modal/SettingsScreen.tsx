import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Switch, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';
import { ThemeMode } from '../../../types';

export const SettingsScreen: React.FC = () => {
  const { tokens, resolvedTheme, themeMode, setThemeMode } = useTheme();

  const themes: { key: ThemeMode; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { key: 'dark', label: 'Late-Night Dark', icon: 'moon' },
    { key: 'light', label: 'Boutique Light', icon: 'sunny' },
    { key: 'system', label: 'System Default', icon: 'phone-portrait' },
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: tokens.background }]} contentContainerStyle={styles.content}>
      {/* THEME */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: tokens.textPrimary }]}>Appearance</Text>
        {themes.map((t) => (
          <TouchableOpacity
            key={t.key}
            onPress={() => setThemeMode(t.key)}
            style={[styles.themeOption, { backgroundColor: tokens.surface, borderColor: themeMode === t.key ? tokens.accent : tokens.border }]}
          >
            <Ionicons name={t.icon} size={20} color={themeMode === t.key ? tokens.accent : tokens.textSecondary} />
            <Text style={[styles.themeLabel, { color: themeMode === t.key ? tokens.accent : tokens.textPrimary }]}>{t.label}</Text>
            {themeMode === t.key && <Ionicons name="checkmark-circle" size={18} color={tokens.accent} />}
          </TouchableOpacity>
        ))}
      </View>

      {/* PLAYBACK */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: tokens.textPrimary }]}>Playback</Text>
        <View style={[styles.settingRow, { borderColor: tokens.border }]}>
          <Text style={[styles.settingLabel, { color: tokens.textPrimary }]}>Default Quality</Text>
          <Text style={[styles.settingValue, { color: tokens.textSecondary }]}>Auto</Text>
        </View>
        <View style={[styles.settingRow, { borderColor: tokens.border }]}>
          <Text style={[styles.settingLabel, { color: tokens.textPrimary }]}>Autoplay Trailers</Text>
          <Switch value={true} trackColor={{ true: tokens.accent }} />
        </View>
        <View style={[styles.settingRow, { borderColor: tokens.border }]}>
          <Text style={[styles.settingLabel, { color: tokens.textPrimary }]}>Cellular Data Warning</Text>
          <Switch value={true} trackColor={{ true: tokens.accent }} />
        </View>
        <View style={[styles.settingRow, { borderColor: tokens.border }]}>
          <Text style={[styles.settingLabel, { color: tokens.textPrimary }]}>Default Subtitles</Text>
          <Text style={[styles.settingValue, { color: tokens.textSecondary }]}>English</Text>
        </View>
      </View>

      {/* DATA */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: tokens.textPrimary }]}>Data</Text>
        <TouchableOpacity style={[styles.actionRow, { borderColor: tokens.border }]}>
          <Ionicons name="trash-outline" size={18} color={tokens.danger} />
          <Text style={[styles.actionLabel, { color: tokens.danger }]}>Clear Cached Media</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionRow, { borderColor: tokens.border }]}>
          <Ionicons name="trash-outline" size={18} color={tokens.danger} />
          <Text style={[styles.actionLabel, { color: tokens.danger }]}>Clear Search History</Text>
        </TouchableOpacity>
      </View>

      {/* ABOUT */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: tokens.textPrimary }]}>About</Text>
        <View style={[styles.settingRow, { borderColor: tokens.border }]}>
          <Text style={[styles.settingLabel, { color: tokens.textPrimary }]}>Version</Text>
          <Text style={[styles.settingValue, { color: tokens.textSecondary }]}>1.0.0</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 100 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 10 },
  themeOption: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 12, borderWidth: 1, marginBottom: 8 },
  themeLabel: { flex: 1, fontSize: 14, fontWeight: '500' },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
  settingLabel: { fontSize: 14 },
  settingValue: { fontSize: 14 },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, borderBottomWidth: 1 },
  actionLabel: { fontSize: 14 },
});
