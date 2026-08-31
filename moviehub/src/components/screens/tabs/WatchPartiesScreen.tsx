import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Users, Plus, Play, Sparkles, Copy, Check, ArrowRight, History, Crown } from 'lucide-react';
import { Movie, WatchParty } from '../../../types';
import { useApp } from '../../../context/AppContext';
import { useTheme } from '../../../context/ThemeContext';
import { BentoCard } from '../../common/BentoCard';
import { BottomSheet } from '../../common/BottomSheet';
import { EmptyState } from '../../common/EmptyState';
import { Button } from '../../common/Button';

export const WatchPartiesScreen: React.FC = () => {
  const { movies, activeParties, pastParties, createWatchParty, joinWatchParty, showToast } = useApp();
  const { tokens, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const [isStartPartyOpen, setIsStartPartyOpen] = useState(false);
  const [selectedMovieId, setSelectedMovieId] = useState<string>(movies[0]?.id || '');
  const [partyTitle, setPartyTitle] = useState('');
  const [joinCodeInput, setJoinCodeInput] = useState('');

  const handleCreateParty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMovieId) return;
    createWatchParty(selectedMovieId, partyTitle || undefined);
    setIsStartPartyOpen(false);
  };

  const handleJoinViaCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCodeInput.trim()) return;
    joinWatchParty(joinCodeInput.trim());
    setJoinCodeInput('');
  };

  const copyRoomCode = (code: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(code);
    showToast(`Copied room code: ${code}`, 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-8 pb-24">
      {/* Top Header */}
      <div>
        <h1 style={{ color: tokens.textPrimary }} className="font-display text-2xl sm:text-3xl font-extrabold">
          Watch Party Cinema
        </h1>
        <p style={{ color: tokens.textSecondary }} className="text-xs sm:text-sm mt-0.5">
          Real-time synchronized screening rooms with integrated audio & chat
        </p>
      </div>

      {/* 1. PRIMARY CTA: LARGE "START A WATCH PARTY" BENTO CARD & JOIN CODE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <BentoCard
          size="featured"
          onClick={() => setIsStartPartyOpen(true)}
          className="lg:col-span-2 p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden group cursor-pointer"
        >
          {/* Background Ambient Glow */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#E8B34D]/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20 group-hover:bg-[#E8B34D]/15 transition-all" />

          <div className="relative z-10 space-y-3 max-w-lg">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8B34D]/15 border border-[#E8B34D]/30 text-[#E8B34D] text-xs font-mono-code font-bold">
              <Sparkles size={13} />
              <span>SYNCHRONIZED AUDITORIUM</span>
            </div>

            <h2 style={{ color: tokens.textPrimary }} className="font-display text-2xl sm:text-4xl font-black leading-tight">
              Host a Private Cinema Screening
            </h2>

            <p style={{ color: tokens.textSecondary }} className="text-xs sm:text-sm leading-relaxed font-normal">
              Select any restored masterpiece, invite your friends with a 8-digit room code, and experience zero-lag synchronized playback.
            </p>
          </div>

          <div className="relative z-10 pt-6">
            <Button variant="primary" size="lg" icon={<Plus size={18} />}>
              Start a Watch Party
            </Button>
          </div>
        </BentoCard>

        {/* Quick Join Card */}
        <BentoCard size="small" elevated className="p-6 flex flex-col justify-between">
          <div className="space-y-2">
            <h3 style={{ color: tokens.textPrimary }} className="font-display text-lg font-bold">
              Join with Code
            </h3>
            <p style={{ color: tokens.textSecondary }} className="text-xs">
              Enter the 8-digit room code provided by the screening host.
            </p>
          </div>

          <form onSubmit={handleJoinViaCode} className="space-y-3 pt-4">
            <input
              type="text"
              value={joinCodeInput}
              onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
              placeholder="e.g. X7K92Q8P"
              maxLength={10}
              style={{
                backgroundColor: tokens.surface,
                borderColor: tokens.border,
                color: tokens.accent,
              }}
              className="w-full text-center tracking-widest font-mono-code font-bold uppercase text-base px-3 py-2.5 rounded-xl border focus:border-[#E8B34D] focus:outline-none"
            />
            <Button
              variant="primary"
              size="md"
              fullWidth
              disabled={joinCodeInput.trim().length < 4}
              type="submit"
            >
              Enter Room
            </Button>
          </form>
        </BentoCard>
      </div>

      {/* 2. ACTIVE WATCH PARTIES SECTION */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#5FBF8A] animate-pulse" />
            <h3 style={{ color: tokens.textPrimary }} className="font-display text-lg sm:text-xl font-bold">
              Active Rooms ({activeParties.length})
            </h3>
          </div>
        </div>

        {activeParties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {activeParties.map((party) => (
              <div
                key={party.id}
                onClick={() => joinWatchParty(party.id)}
                style={{
                  backgroundColor: tokens.surface,
                  borderColor: tokens.border,
                }}
                className="p-4 sm:p-5 rounded-[22px] border hover:border-[#E8B34D] cursor-pointer transition-all flex flex-col justify-between group shadow-sm"
              >
                <div className="flex gap-4">
                  {/* Movie Poster */}
                  <img
                    src={party.movie.posterUrl}
                    alt={party.movie.title}
                    className="w-20 sm:w-24 aspect-[2/3] object-cover rounded-xl flex-shrink-0"
                  />

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      {/* Room Code Badge in Mono */}
                      <button
                        onClick={(e) => copyRoomCode(party.roomCode, e)}
                        style={{
                          backgroundColor: isDark ? 'rgba(232, 179, 77, 0.1)' : 'rgba(196, 135, 42, 0.1)',
                          borderColor: tokens.border,
                          color: tokens.accent,
                        }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border text-xs font-mono-code font-bold hover:scale-105 transition-all"
                        title="Click to copy room code"
                      >
                        <span>{party.roomCode}</span>
                        <Copy size={11} />
                      </button>

                      <span
                        style={{ color: tokens.success }}
                        className="text-[11px] font-mono-code font-semibold flex items-center gap-1"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#5FBF8A]" />
                        Live
                      </span>
                    </div>

                    <h4
                      style={{ color: tokens.textPrimary }}
                      className="font-display text-base sm:text-lg font-bold truncate group-hover:text-[#E8B34D] transition-colors"
                    >
                      {party.title}
                    </h4>

                    <p style={{ color: tokens.textSecondary }} className="text-xs line-clamp-1">
                      Screening: <strong className="font-semibold text-white/80">{party.movie.title}</strong>
                    </p>

                    <p style={{ color: tokens.textSecondary }} className="text-[11px] flex items-center gap-1">
                      <Crown size={12} className="text-[#E8B34D]" /> Host: {party.hostName}
                    </p>
                  </div>
                </div>

                {/* Bottom Row: Member Avatar Stack & Join CTA */}
                <div
                  style={{ borderColor: tokens.border }}
                  className="mt-4 pt-3 border-t flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    {/* Avatars */}
                    <div className="flex -space-x-2 overflow-hidden">
                      {party.members.map((member, i) => (
                        <img
                          key={member.id || i}
                          src={member.avatarUrl}
                          alt={member.name}
                          className="inline-block h-7 w-7 rounded-full ring-2 ring-[#131722] object-cover"
                        />
                      ))}
                    </div>
                    <span style={{ color: tokens.textSecondary }} className="text-xs font-mono-code">
                      {party.members.length} watching
                    </span>
                  </div>

                  <Button variant="primary" size="sm" icon={<Play size={12} fill="currentColor" />}>
                    Join Screening
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Users size={28} />}
            title="No active watch parties"
            description="Start a private room and invite fellow cinephiles to watch simultaneously."
            actionLabel="Start a Watch Party"
            onAction={() => setIsStartPartyOpen(true)}
          />
        )}
      </section>

      {/* 3. PAST PARTIES SECTION */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <History size={18} style={{ color: tokens.accent }} />
          <h3 style={{ color: tokens.textPrimary }} className="font-display text-lg sm:text-xl font-bold">
            Past Screenings & Archives
          </h3>
        </div>

        <div className="space-y-3 max-w-4xl">
          {pastParties.map((past) => (
            <div
              key={past.id}
              style={{
                backgroundColor: tokens.surface,
                borderColor: tokens.border,
              }}
              className="p-3.5 sm:p-4 rounded-[20px] border flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <img
                  src={past.posterUrl}
                  alt={past.movieTitle}
                  className="w-12 aspect-[2/3] object-cover rounded-lg flex-shrink-0"
                />
                <div className="min-w-0">
                  <h4 style={{ color: tokens.textPrimary }} className="font-display text-sm sm:text-base font-bold truncate">
                    {past.title}
                  </h4>
                  <p style={{ color: tokens.textSecondary }} className="text-xs truncate">
                    {past.movieTitle} • Hosted by {past.hostName}
                  </p>
                  <span style={{ color: tokens.textSecondary }} className="text-[10px] font-mono-code">
                    {past.date}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 flex-shrink-0">
                <div className="hidden sm:flex -space-x-2">
                  {past.attendeeAvatars.map((av, idx) => (
                    <img
                      key={idx}
                      src={av}
                      alt="Attendee"
                      className="inline-block h-6 w-6 rounded-full ring-2 ring-[#131722] object-cover"
                    />
                  ))}
                </div>
                <span
                  style={{ backgroundColor: tokens.surfaceElevated, color: tokens.textSecondary }}
                  className="text-xs font-mono-code px-2.5 py-1 rounded-full"
                >
                  {past.attendeesCount} attended
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Start Watch Party Modal */}
      <BottomSheet
        isOpen={isStartPartyOpen}
        onClose={() => setIsStartPartyOpen(false)}
        title="Create Watch Party Room"
      >
        <form onSubmit={handleCreateParty} className="space-y-5">
          <div>
            <label style={{ color: tokens.textSecondary }} className="block text-xs font-semibold uppercase tracking-wider mb-2">
              Select Film from Catalogue
            </label>
            <div className="grid grid-cols-3 gap-3 max-h-56 overflow-y-auto no-scrollbar p-1">
              {movies.map((m) => {
                const isSelected = selectedMovieId === m.id;
                return (
                  <div
                    key={m.id}
                    onClick={() => setSelectedMovieId(m.id)}
                    style={{
                      borderColor: isSelected ? tokens.accent : tokens.border,
                      backgroundColor: isSelected ? 'rgba(232, 179, 77, 0.1)' : tokens.surface,
                    }}
                    className="p-2 rounded-xl border cursor-pointer text-center space-y-1 transition-all"
                  >
                    <img
                      src={m.posterUrl}
                      alt={m.title}
                      className="w-full aspect-[2/3] object-cover rounded-lg"
                    />
                    <p style={{ color: tokens.textPrimary }} className="text-[11px] font-semibold truncate">
                      {m.title}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <label style={{ color: tokens.textSecondary }} className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
              Room Name / Screening Title
            </label>
            <input
              type="text"
              value={partyTitle}
              onChange={(e) => setPartyTitle(e.target.value)}
              placeholder="e.g. Midnight Screening & Discussion"
              style={{
                backgroundColor: tokens.surface,
                borderColor: tokens.border,
                color: tokens.textPrimary,
              }}
              className="w-full px-3.5 py-3 rounded-xl border text-sm focus:border-[#E8B34D] focus:outline-none"
            />
          </div>

          <div className="pt-2">
            <Button variant="primary" size="lg" fullWidth type="submit">
              Launch Screening Room
            </Button>
          </div>
        </form>
      </BottomSheet>
    </div>
  );
};
