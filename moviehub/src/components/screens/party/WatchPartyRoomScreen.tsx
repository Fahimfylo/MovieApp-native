import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Copy,
  Share2,
  Crown,
  Users,
  Send,
  Smile,
  LogOut,
  Sparkles,
  Radio,
  UserPlus,
  RefreshCw,
} from 'lucide-react';
import { WatchParty, PartyMember, PartyChatMessage } from '../../../types';
import { useApp } from '../../../context/AppContext';
import { useTheme } from '../../../context/ThemeContext';
import { BottomSheet } from '../../common/BottomSheet';
import { Button } from '../../common/Button';

interface WatchPartyRoomScreenProps {
  roomId: string;
}

export const WatchPartyRoomScreen: React.FC<WatchPartyRoomScreenProps> = ({ roomId }) => {
  const {
    activeParties,
    currentParty,
    currentUser,
    leaveWatchParty,
    sendPartyChatMessage,
    togglePartyPlayback,
    seekPartyPlayback,
    simulatePeerJoin,
    simulatePeerReconnectToggle,
    showToast,
  } = useApp();

  const { tokens, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const party: WatchParty = currentParty || activeParties.find((p) => p.id === roomId) || activeParties[0];

  const isHost = party.hostId === (currentUser?.id || 'user-marcus');
  const [chatInput, setChatInput] = useState('');
  const [isInviteSheetOpen, setIsInviteSheetOpen] = useState(false);
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'members'>('chat');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll chat to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [party.messages]);

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(party.roomCode);
    showToast(`Room code copied: ${party.roomCode}`, 'success');
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    sendPartyChatMessage(chatInput);
    setChatInput('');
  };

  const quickEmojis = ['🍿', '🔥', '😱', '👏', '❤️', '🤯'];

  const addEmoji = (emoji: string) => {
    setChatInput((prev) => prev + emoji);
  };

  // Format timecode
  const formatTimecode = (sec: number) => {
    const s = Math.floor(sec);
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
  };

  const totalDuration = party.movie.totalDurationSeconds || party.movie.runtimeMinutes * 60;
  const progressPercent = Math.min(100, (party.currentPlaybackSeconds / totalDuration) * 100);

  return (
    <div className="min-h-screen bg-[#0B0E14] text-[#F5F3EE] flex flex-col justify-between pb-6">
      {/* 1. ROOM HEADER */}
      <header className="px-4 py-3 border-b border-[#262B3A] bg-[#131722]/90 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setIsLeaveModalOpen(true)}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            title="Leave Room"
          >
            <ArrowLeft size={18} />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-display font-bold text-sm sm:text-base text-[#F5F3EE] truncate">
                {party.title}
              </h2>
              {/* Sync Status Pill Indicator */}
              <span
                style={{
                  backgroundColor: party.syncState === 'synced' ? 'rgba(95, 191, 138, 0.15)' : 'rgba(224, 166, 62, 0.15)',
                  color: party.syncState === 'synced' ? '#5FBF8A' : '#E0A63E',
                  borderColor: party.syncState === 'synced' ? 'rgba(95, 191, 138, 0.3)' : 'rgba(224, 166, 62, 0.3)',
                }}
                className="text-[10px] font-mono-code font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border flex items-center gap-1 transition-all"
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    party.syncState === 'synced' ? 'bg-[#5FBF8A]' : 'bg-[#E0A63E] animate-ping'
                  }`}
                />
                {party.syncState === 'synced' ? 'Synced' : 'Syncing...'}
              </span>
            </div>

            {/* Room Code Tap-to-Copy */}
            <div className="flex items-center gap-2 text-xs font-mono-code text-[#8B92A5] mt-0.5">
              <span>Code:</span>
              <button
                onClick={handleCopyCode}
                className="font-bold text-[#E8B34D] hover:underline flex items-center gap-1"
                title="Tap to copy room code"
              >
                <span>{party.roomCode}</span>
                <Copy size={11} />
              </button>
            </div>
          </div>
        </div>

        {/* Right Header Actions */}
        <div className="flex items-center gap-2">
          <Button
            variant="glass"
            size="sm"
            onClick={() => setIsInviteSheetOpen(true)}
            icon={<Share2 size={13} />}
          >
            Invite
          </Button>

          <button
            onClick={() => setIsLeaveModalOpen(true)}
            className="p-2 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all"
            title="Leave Party"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {/* 2. SYNCHRONIZED PLAYER CANVAS */}
      <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 pt-4 flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Player Screen & Host Controls */}
        <div className="lg:col-span-2 space-y-4">
          <div className="relative aspect-video rounded-[24px] overflow-hidden bg-black border border-[#262B3A] shadow-2xl group flex items-center justify-center">
            <img
              src={party.movie.backdropUrl}
              alt={party.movie.title}
              className="w-full h-full object-cover brightness-[0.7]"
            />

            {/* Synchronized Watermark */}
            <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-[11px] font-mono-code text-[#E8B34D] border border-white/10 flex items-center gap-1.5">
              <Radio size={12} className="animate-pulse text-[#5FBF8A]" />
              <span>LIVE AUDITORIUM • {party.members.length} CONNECTED</span>
            </div>

            {/* Center Playback Indicator */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              {!party.isPlaying && (
                <div className="p-4 rounded-full bg-black/60 backdrop-blur-md text-[#E8B34D] border border-white/10 animate-pulse">
                  <Pause size={32} fill="currentColor" />
                </div>
              )}
            </div>

            {/* Bottom Scrubber inside Player */}
            <div className="absolute bottom-0 inset-x-0 p-3 sm:p-4 bg-gradient-to-t from-black/90 to-transparent space-y-2">
              <div className="relative flex items-center">
                {/* 35mm film perforation track background */}
                <div className="absolute inset-x-0 h-2 rounded-full bg-[#1B202D] border border-[#262B3A] overflow-hidden flex items-center justify-around px-1 opacity-70">
                  {Array.from({ length: 32 }).map((_, i) => (
                    <div key={i} className="h-1 w-1.5 bg-white/10 rounded-[1px]" />
                  ))}
                </div>
                <div
                  style={{ width: `${progressPercent}%`, backgroundColor: '#E8B34D' }}
                  className="absolute left-0 h-2 rounded-l-full pointer-events-none"
                />
                <input
                  type="range"
                  min="0"
                  max={totalDuration}
                  value={party.currentPlaybackSeconds}
                  disabled={!isHost}
                  onChange={(e) => isHost && seekPartyPlayback(parseFloat(e.target.value))}
                  className={`w-full h-4 opacity-0 z-10 ${isHost ? 'cursor-pointer' : 'cursor-not-allowed'}`}
                />
              </div>

              <div className="flex justify-between items-center text-xs font-mono-code text-[#F5F3EE]">
                <span className="text-[#E8B34D]">{formatTimecode(party.currentPlaybackSeconds)}</span>
                <span className="text-[#8B92A5]">{formatTimecode(totalDuration)}</span>
              </div>
            </div>
          </div>

          {/* Transport Controls (Host Only vs Participant Read-Only) */}
          <div
            style={{
              backgroundColor: tokens.surface,
              borderColor: tokens.border,
            }}
            className="p-4 rounded-[22px] border flex flex-col sm:flex-row items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <button
                disabled={!isHost}
                onClick={() => isHost && seekPartyPlayback(Math.max(0, party.currentPlaybackSeconds - 10))}
                className={`p-3 rounded-full border border-[#262B3A] transition-all ${
                  isHost ? 'hover:bg-white/10 text-white cursor-pointer' : 'opacity-40 cursor-not-allowed text-gray-500'
                }`}
                title={isHost ? 'Rewind 10s' : 'Only host can seek'}
              >
                <RotateCcw size={18} />
              </button>

              <button
                disabled={!isHost}
                onClick={() => {
                  if (isHost) {
                    togglePartyPlayback();
                  } else {
                    showToast('Only the screening host can control playback', 'warning');
                  }
                }}
                style={{
                  backgroundColor: isHost ? tokens.accent : '#262B3A',
                  color: isHost ? '#0B0E14' : '#8B92A5',
                }}
                className={`p-3.5 rounded-full font-bold shadow-lg transition-transform ${
                  isHost ? 'hover:scale-105 cursor-pointer' : 'opacity-60 cursor-not-allowed'
                }`}
                title={isHost ? (party.isPlaying ? 'Pause' : 'Play') : 'Only host can control'}
              >
                {party.isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
              </button>

              <button
                disabled={!isHost}
                onClick={() => isHost && seekPartyPlayback(Math.min(totalDuration, party.currentPlaybackSeconds + 10))}
                className={`p-3 rounded-full border border-[#262B3A] transition-all ${
                  isHost ? 'hover:bg-white/10 text-white cursor-pointer' : 'opacity-40 cursor-not-allowed text-gray-500'
                }`}
                title={isHost ? 'Forward 10s' : 'Only host can seek'}
              >
                <RotateCw size={18} />
              </button>

              {!isHost && (
                <span className="text-xs text-[#8B92A5] italic">
                  👑 Playback is synchronized by host ({party.hostName})
                </span>
              )}
            </div>

            {/* Test Simulation Buttons (Simulate Peer Events) */}
            <div className="flex items-center gap-2">
              <button
                onClick={simulatePeerJoin}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1B202D] border border-[#262B3A] text-xs text-[#8B92A5] hover:text-[#E8B34D] transition-colors"
                title="Simulate someone joining the room"
              >
                <UserPlus size={13} />
                <span>Simulate Join</span>
              </button>
              <button
                onClick={simulatePeerReconnectToggle}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1B202D] border border-[#262B3A] text-xs text-[#8B92A5] hover:text-[#E0A63E] transition-colors"
                title="Simulate peer connection status change"
              >
                <RefreshCw size={13} />
                <span>Simulate Status</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Live Chat & Member Tab Panel */}
        <div
          style={{
            backgroundColor: tokens.surfaceElevated,
            borderColor: tokens.border,
          }}
          className="rounded-[24px] border flex flex-col h-[480px] lg:h-auto shadow-xl overflow-hidden"
        >
          {/* Panel Tab Switcher */}
          <div className="flex border-b border-[#262B3A] p-1.5 bg-[#131722]">
            <button
              onClick={() => setActiveTab('chat')}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                activeTab === 'chat' ? 'bg-[#1B202D] text-[#E8B34D]' : 'text-[#8B92A5] hover:text-white'
              }`}
            >
              <span>Room Chat ({party.messages.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('members')}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                activeTab === 'members' ? 'bg-[#1B202D] text-[#E8B34D]' : 'text-[#8B92A5] hover:text-white'
              }`}
            >
              <span>Audience ({party.members.length})</span>
            </button>
          </div>

          {/* TAB CONTENT: 1. CHAT PANEL */}
          {activeTab === 'chat' ? (
            <div className="flex-1 flex flex-col justify-between p-4 overflow-hidden">
              {/* Message Feed */}
              <div className="space-y-3 overflow-y-auto no-scrollbar flex-1 pr-1">
                {party.messages.map((msg) => {
                  if (msg.isSystem) {
                    return (
                      <div key={msg.id} className="text-center my-2">
                        <span className="text-[11px] font-mono-code text-[#8B92A5] bg-[#131722] px-2.5 py-1 rounded-full border border-[#262B3A]">
                          {msg.text}
                        </span>
                      </div>
                    );
                  }

                  const isMe = msg.userId === currentUser?.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex gap-2.5 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}
                    >
                      <img
                        src={msg.userAvatar}
                        alt={msg.userName}
                        className="w-7 h-7 rounded-full object-cover ring-1 ring-white/10 flex-shrink-0"
                      />
                      <div
                        className={`max-w-[80%] rounded-2xl p-3 text-xs ${
                          isMe
                            ? 'bg-[#E8B34D] text-[#0B0E14] font-medium'
                            : 'bg-[#131722] text-[#F5F3EE] border border-[#262B3A]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span
                            className={`font-bold text-[11px] ${
                              isMe ? 'text-[#0B0E14]' : msg.isHost ? 'text-[#E8B34D]' : 'text-gray-300'
                            }`}
                          >
                            {msg.userName} {msg.isHost && '👑'}
                          </span>
                          <span className={`text-[10px] font-mono-code ${isMe ? 'text-[#0B0E14]/70' : 'text-gray-500'}`}>
                            {msg.timestamp}
                          </span>
                        </div>
                        <p className="leading-relaxed">{msg.text}</p>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Emojis & Chat Input Form */}
              <div className="pt-3 border-t border-[#262B3A] space-y-2">
                <div className="flex gap-1.5 justify-around">
                  {quickEmojis.map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => addEmoji(emoji)}
                      className="p-1 rounded-lg hover:bg-white/10 text-sm transition-transform hover:scale-125"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Comment on this scene..."
                    style={{
                      backgroundColor: tokens.surface,
                      borderColor: tokens.border,
                      color: tokens.textPrimary,
                    }}
                    className="flex-1 px-3.5 py-2.5 rounded-xl border text-xs focus:border-[#E8B34D] focus:outline-none"
                  />
                  <Button variant="primary" size="icon" type="submit">
                    <Send size={14} />
                  </Button>
                </form>
              </div>
            </div>
          ) : (
            /* TAB CONTENT: 2. MEMBERS LIST */
            <div className="p-4 space-y-3 overflow-y-auto no-scrollbar flex-1">
              {party.members.map((member) => (
                <div
                  key={member.id}
                  style={{ backgroundColor: tokens.surface, borderColor: tokens.border }}
                  className="flex items-center justify-between p-3 rounded-xl border"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <img
                        src={member.avatarUrl}
                        alt={member.name}
                        className="w-9 h-9 rounded-full object-cover ring-2 ring-white/10"
                      />
                      {/* Connection status indicator dot */}
                      <span
                        className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-[#131722] ${
                          member.status === 'connected' ? 'bg-[#5FBF8A]' : 'bg-[#E0A63E] animate-pulse'
                        }`}
                      />
                    </div>

                    <div>
                      <div className="flex items-center gap-1.5">
                        <span style={{ color: tokens.textPrimary }} className="text-xs font-bold">
                          {member.name}
                        </span>
                        {member.isHost && <Crown size={13} className="text-[#E8B34D]" />}
                      </div>
                      <span
                        style={{ color: member.status === 'connected' ? tokens.success : tokens.warning }}
                        className="text-[10px] font-mono-code capitalize"
                      >
                        {member.status === 'connected' ? 'Connected' : 'Reconnecting...'}
                      </span>
                    </div>
                  </div>

                  {member.isHost && (
                    <span
                      style={{ backgroundColor: 'rgba(232, 179, 77, 0.15)', color: tokens.accent }}
                      className="text-[10px] font-mono-code font-bold px-2 py-0.5 rounded-md"
                    >
                      HOST
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Invite Share Modal */}
      <BottomSheet
        isOpen={isInviteSheetOpen}
        onClose={() => setIsInviteSheetOpen(false)}
        title="Invite Cinephiles"
      >
        <div className="space-y-4">
          <div
            style={{ backgroundColor: tokens.surface, borderColor: tokens.border }}
            className="p-4 rounded-xl border text-center space-y-1"
          >
            <span style={{ color: tokens.textSecondary }} className="text-xs font-mono-code uppercase">
              Room Code
            </span>
            <div className="text-2xl font-mono-code font-black text-[#E8B34D] tracking-widest">
              {party.roomCode}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {['Copy Invitation Link', 'WhatsApp', 'Telegram', 'Messenger'].map((channel) => (
              <button
                key={channel}
                onClick={() => {
                  navigator.clipboard?.writeText(
                    `Join my MovieHub watch party for "${party.movie.title}" with room code: ${party.roomCode}`
                  );
                  showToast('Invitation link copied', 'success');
                  setIsInviteSheetOpen(false);
                }}
                style={{
                  backgroundColor: tokens.surface,
                  borderColor: tokens.border,
                  color: tokens.textPrimary,
                }}
                className="py-3 px-4 rounded-xl border text-xs font-semibold hover:border-[#E8B34D] transition-colors text-center"
              >
                {channel}
              </button>
            ))}
          </div>
        </div>
      </BottomSheet>

      {/* Leave Party Modal */}
      <BottomSheet
        isOpen={isLeaveModalOpen}
        onClose={() => setIsLeaveModalOpen(false)}
        title={isHost ? 'End Watch Party?' : 'Leave Watch Party?'}
      >
        <div className="space-y-4 text-center">
          <p style={{ color: tokens.textSecondary }} className="text-xs leading-relaxed">
            {isHost
              ? 'As the screening host, leaving will end the synchronized session for all participants.'
              : 'You can rejoin anytime using the room code while this screening is active.'}
          </p>

          <div className="pt-2 flex gap-3">
            <Button
              variant="secondary"
              size="md"
              fullWidth
              onClick={() => setIsLeaveModalOpen(false)}
            >
              Stay in Room
            </Button>
            <Button
              variant="destructive"
              size="md"
              fullWidth
              onClick={() => {
                setIsLeaveModalOpen(false);
                leaveWatchParty();
              }}
            >
              {isHost ? 'End Session' : 'Leave Party'}
            </Button>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
};
