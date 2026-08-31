import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppRoute } from '../../../navigation/hooks';
import { useApp } from '../../../context/AppContext';
import { useTheme } from '../../../context/ThemeContext';
import { Button } from '../../common/Button';

export const WatchPartyRoomScreen: React.FC = () => {
  const route = useAppRoute<'watch_party_room'>();
  const { roomId } = route.params;
  const { currentParty, leaveWatchParty, togglePartyPlayback, seekPartyPlayback, sendPartyChatMessage, simulatePeerJoin, simulatePeerReconnectToggle } = useApp();
  const { tokens } = useTheme();
  const [message, setMessage] = useState('');

  if (!currentParty) {
    return (
      <View style={[styles.container, { backgroundColor: tokens.background, alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={{ color: tokens.textSecondary }}>No active party</Text>
      </View>
    );
  }

  const handleSend = () => {
    if (message.trim()) {
      sendPartyChatMessage(message.trim());
      setMessage('');
    }
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <View style={[styles.container, { backgroundColor: tokens.background }]}>
      {/* PARTY HEADER */}
      <View style={[styles.header, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
        <View style={styles.headerInfo}>
          <View style={styles.liveBadge}>
            <View style={[styles.liveDot, { backgroundColor: tokens.success }]} />
            <Text style={[styles.liveText, { color: tokens.success }]}>LIVE</Text>
          </View>
          <Text style={[styles.roomTitle, { color: tokens.textPrimary }]} numberOfLines={1}>{currentParty.title}</Text>
          <Text style={[styles.roomCode, { color: tokens.textSecondary }]}>Room: {currentParty.roomCode}</Text>
        </View>
        <View style={[styles.syncBadge, { backgroundColor: currentParty.syncState === 'synced' ? `${tokens.success}20` : `${tokens.warning}20` }]}>
          <Text style={[styles.syncText, { color: currentParty.syncState === 'synced' ? tokens.success : tokens.warning }]}>
            {currentParty.syncState === 'synced' ? '✓ Synced' : '⟳ Syncing'}
          </Text>
        </View>
      </View>

      {/* PLAYER AREA */}
      <View style={[styles.playerArea, { backgroundColor: '#000' }]}>
        <Text style={[styles.playerTitle, { color: tokens.textPrimary }]}>{currentParty.movie.title}</Text>
        <Text style={styles.playerTime}>{formatTime(currentParty.currentPlaybackSeconds)}</Text>
        <View style={styles.playerControls}>
          <Button variant="secondary" size="sm" onPress={() => seekPartyPlayback(Math.max(0, currentParty.currentPlaybackSeconds - 10))}>
            ◀◀ 10s
          </Button>
          <Button variant="primary" size="lg" onPress={togglePartyPlayback}>
            {currentParty.isPlaying ? '⏸ Pause' : '▶ Play'}
          </Button>
          <Button variant="secondary" size="sm" onPress={() => seekPartyPlayback(currentParty.currentPlaybackSeconds + 10)}>
            10s ▶▶
          </Button>
        </View>
      </View>

      {/* MEMBERS */}
      <View style={[styles.membersBar, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
        <Text style={[styles.membersTitle, { color: tokens.textPrimary }]}>Members ({currentParty.members.length})</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.memberAvatars}>
          {currentParty.members.map((m) => (
            <View key={m.id} style={styles.memberItem}>
              {m.avatarUrl ? <Image source={{ uri: m.avatarUrl }} style={styles.memberAvatar} /> : (
                <View style={[styles.memberAvatarPlaceholder, { backgroundColor: tokens.surfaceElevated }]}>
                  <Text style={{ color: tokens.textSecondary, fontSize: 12 }}>{m.name[0]}</Text>
                </View>
              )}
              <Text style={[styles.memberName, { color: tokens.textSecondary }]} numberOfLines={1}>{m.name.split(' ')[0]}</Text>
              {m.isHost && <Ionicons name="diamond" size={10} color={tokens.accent} />}
              {m.status === 'reconnecting' && <Text style={{ color: tokens.warning, fontSize: 9 }}>...</Text>}
            </View>
          ))}
        </ScrollView>
      </View>

      {/* CHAT */}
      <View style={[styles.chatSection, { borderTopColor: tokens.border }]}>
        <ScrollView style={styles.chatMessages} showsVerticalScrollIndicator={false}>
          {currentParty.messages.map((msg) => (
            <View key={msg.id} style={[styles.chatBubble, msg.isSystem && styles.systemBubble]}>
              {msg.isSystem ? (
                <Text style={[styles.systemText, { color: tokens.textSecondary }]}>{msg.text}</Text>
              ) : (
                <>
                  <Text style={[styles.chatAuthor, { color: msg.isHost ? tokens.accent : tokens.textPrimary }]}>
                    {msg.userName} {msg.isHost ? '👑' : ''}
                  </Text>
                  <Text style={[styles.chatMsg, { color: tokens.textSecondary }]}>{msg.text}</Text>
                  <Text style={[styles.chatTime, { color: tokens.textSecondary }]}>{msg.timestamp}</Text>
                </>
              )}
            </View>
          ))}
        </ScrollView>
        <View style={[styles.chatInput, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
          <TextInput
            style={[styles.chatField, { color: tokens.textPrimary }]}
            value={message}
            onChangeText={setMessage}
            placeholder="Say something..."
            placeholderTextColor={tokens.textSecondary}
          />
          <TouchableOpacity onPress={handleSend} style={[styles.sendBtn, { backgroundColor: tokens.accent }]}>
            <Ionicons name="send" size={16} color="#000" />
          </TouchableOpacity>
        </View>
      </View>

      {/* BOTTOM ACTIONS */}
      <View style={[styles.bottomActions, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
        <Button variant="secondary" size="sm" onPress={simulatePeerJoin}>Simulate Peer</Button>
        <Button variant="destructive" size="sm" onPress={leaveWatchParty}>Leave Room</Button>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderBottomWidth: 1 },
  headerInfo: { flex: 1 },
  liveBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 2 },
  liveDot: { width: 6, height: 6, borderRadius: 3 },
  liveText: { fontSize: 10, fontWeight: '700' },
  roomTitle: { fontSize: 14, fontWeight: '700' },
  roomCode: { fontSize: 11, fontVariant: ['tabular-nums'] },
  syncBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  syncText: { fontSize: 11, fontWeight: '600' },
  playerArea: { height: 180, alignItems: 'center', justifyContent: 'center' },
  playerTitle: { fontSize: 18, fontWeight: '700' },
  playerTime: { color: '#999', fontSize: 14, marginTop: 4, fontVariant: ['tabular-nums'] },
  playerControls: { flexDirection: 'row', gap: 12, marginTop: 16 },
  membersBar: { padding: 10, borderBottomWidth: 1 },
  membersTitle: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  memberAvatars: { gap: 10 },
  memberItem: { alignItems: 'center', width: 50 },
  memberAvatar: { width: 36, height: 36, borderRadius: 18 },
  memberAvatarPlaceholder: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  memberName: { fontSize: 9, marginTop: 2, textAlign: 'center' },
  chatSection: { flex: 1, borderTopWidth: 1 },
  chatMessages: { flex: 1, padding: 10 },
  chatBubble: { marginBottom: 8 },
  systemBubble: { alignItems: 'center', marginVertical: 4 },
  systemText: { fontSize: 11, fontStyle: 'italic' },
  chatAuthor: { fontSize: 12, fontWeight: '700' },
  chatMsg: { fontSize: 13, marginTop: 2 },
  chatTime: { fontSize: 9, marginTop: 1 },
  chatInput: { flexDirection: 'row', gap: 8, padding: 10, borderTopWidth: 1 },
  chatField: { flex: 1, fontSize: 13 },
  sendBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  bottomActions: { flexDirection: 'row', justifyContent: 'space-around', padding: 10, borderTopWidth: 1 },
});
