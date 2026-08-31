import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, TextInput, StyleSheet, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRootNavigation } from '../../../navigation/hooks';
import { useApp } from '../../../context/AppContext';
import { useTheme } from '../../../context/ThemeContext';
import { Button } from '../../common/Button';

export const WatchPartiesScreen: React.FC = () => {
  const { activeParties, pastParties, createWatchParty, joinWatchParty, movies } = useApp();
  const navigation = useRootNavigation();
  const { tokens } = useTheme();
  const [roomCode, setRoomCode] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  return (
    <ScrollView style={[styles.container, { backgroundColor: tokens.background }]} showsVerticalScrollIndicator={false}>
      {/* CREATE / JOIN */}
      <View style={styles.section}>
        <View style={[styles.joinCard, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
          <Text style={[styles.cardTitle, { color: tokens.textPrimary }]}>Join a Watch Party</Text>
          <View style={styles.joinRow}>
            <TextInput
              style={[styles.codeInput, { backgroundColor: tokens.surfaceElevated, borderColor: tokens.border, color: tokens.textPrimary }]}
              value={roomCode}
              onChangeText={setRoomCode}
              placeholder="Enter room code"
              placeholderTextColor={tokens.textSecondary}
              autoCapitalize="characters"
            />
            <Button variant="primary" size="md" onPress={() => { if (roomCode) joinWatchParty(roomCode); }}>
              Join
            </Button>
          </View>
        </View>
      </View>

      {/* CREATE BUTTON */}
      <View style={styles.section}>
        <Button variant="primary" size="lg" fullWidth onPress={() => { if (movies.length > 0) createWatchParty(movies[0].id); }}>
          + Create New Watch Party
        </Button>
      </View>

      {/* ACTIVE ROOMS */}
      {activeParties.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: tokens.textPrimary }]}>Active Rooms</Text>
          {activeParties.map((party) => (
            <TouchableOpacity
              key={party.id}
              style={[styles.partyCard, { backgroundColor: tokens.surface, borderColor: tokens.border }]}
              onPress={() => navigation.navigate('watch_party_room', { roomId: party.id })}
            >
              <Image source={{ uri: party.movie.posterUrl }} style={styles.partyPoster} />
              <View style={styles.partyInfo}>
                <View style={styles.liveBadge}>
                  <View style={[styles.liveDot, { backgroundColor: tokens.success }]} />
                  <Text style={[styles.liveText, { color: tokens.success }]}>LIVE</Text>
                </View>
                <Text style={[styles.partyTitle, { color: tokens.textPrimary }]} numberOfLines={1}>{party.title}</Text>
                <Text style={[styles.partyHost, { color: tokens.textSecondary }]}>Host: {party.hostName}</Text>
                <View style={styles.memberRow}>
                  <Text style={[styles.memberCount, { color: tokens.textSecondary }]}>{party.members.length} members</Text>
                </View>
              </View>
              <View style={[styles.roomCodeBadge, { backgroundColor: tokens.surfaceElevated, borderColor: tokens.border }]}>
                <Text style={[styles.roomCode, { color: tokens.accent }]}>{party.roomCode}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* PAST SCREENINGS */}
      <View style={[styles.section, { marginBottom: 100 }]}>
        <Text style={[styles.sectionTitle, { color: tokens.textPrimary }]}>Past Screenings</Text>
        {pastParties.map((party) => (
          <View key={party.id} style={[styles.pastCard, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
            <Image source={{ uri: party.posterUrl }} style={styles.pastPoster} />
            <View style={styles.pastInfo}>
              <Text style={[styles.pastTitle, { color: tokens.textPrimary }]} numberOfLines={1}>{party.title}</Text>
              <Text style={[styles.pastMovie, { color: tokens.textSecondary }]} numberOfLines={1}>{party.movieTitle}</Text>
              <Text style={[styles.pastDate, { color: tokens.textSecondary }]}>{party.date} • {party.attendeesCount} attendees</Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  section: { paddingHorizontal: 16, marginTop: 16 },
  joinCard: { padding: 16, borderRadius: 16, borderWidth: 1 },
  cardTitle: { fontSize: 16, fontWeight: '700', marginBottom: 10 },
  joinRow: { flexDirection: 'row', gap: 10 },
  codeInput: { flex: 1, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, borderWidth: 1, fontSize: 14, fontWeight: '600', letterSpacing: 2 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  partyCard: { flexDirection: 'row', padding: 12, borderRadius: 16, borderWidth: 1, marginBottom: 10, alignItems: 'center', gap: 12 },
  partyPoster: { width: 60, height: 90, borderRadius: 10 },
  partyInfo: { flex: 1 },
  liveBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 },
  liveDot: { width: 6, height: 6, borderRadius: 3 },
  liveText: { fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  partyTitle: { fontSize: 14, fontWeight: '700' },
  partyHost: { fontSize: 12, marginTop: 2 },
  memberRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  memberCount: { fontSize: 11 },
  roomCodeBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, borderWidth: 1 },
  roomCode: { fontSize: 11, fontWeight: '700', fontVariant: ['tabular-nums'], letterSpacing: 1 },
  pastCard: { flexDirection: 'row', padding: 10, borderRadius: 12, borderWidth: 1, marginBottom: 8, alignItems: 'center', gap: 10 },
  pastPoster: { width: 48, height: 72, borderRadius: 8 },
  pastInfo: { flex: 1 },
  pastTitle: { fontSize: 13, fontWeight: '700' },
  pastMovie: { fontSize: 11, marginTop: 2 },
  pastDate: { fontSize: 10, marginTop: 2 },
});