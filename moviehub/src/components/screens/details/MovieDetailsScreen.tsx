import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Play,
  Bookmark,
  Check,
  Users,
  Star,
  Clock,
  Clapperboard,
  Share2,
  Film,
  X,
} from 'lucide-react';
import { Movie } from '../../../types';
import { useApp } from '../../../context/AppContext';
import { useTheme } from '../../../context/ThemeContext';
import { MovieCard } from '../../common/MovieCard';
import { Button } from '../../common/Button';
import { BottomSheet } from '../../common/BottomSheet';
import { SprocketDivider } from '../../common/SprocketDivider';

interface MovieDetailsScreenProps {
  movieId: string;
}

export const MovieDetailsScreen: React.FC<MovieDetailsScreenProps> = ({ movieId }) => {
  const {
    getMovieById,
    movies,
    goBack,
    navigate,
    isInWatchlist,
    toggleWatchlist,
    movieProgress,
    createWatchParty,
    showToast,
  } = useApp();

  const { tokens, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const [isTrailerModalOpen, setIsTrailerModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  const movie = getMovieById(movieId) || movies[0];
  const inWatchlist = isInWatchlist(movie.id);

  const currentProgressSeconds = movieProgress[movie.id] || movie.partialProgressSeconds || 0;
  const hasProgress = currentProgressSeconds > 0;

  const formatProgressTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  const similarMovies = movies.filter((m) => m.id !== movie.id && m.genres.some((g) => movie.genres.includes(g)));

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    showToast('Movie link copied to clipboard', 'success');
    setIsShareModalOpen(false);
  };

  return (
    <div className="min-h-screen pb-24 relative">
      {/* 1. BACKDROP WITH GRADIENT FADE */}
      <div className="relative w-full h-[320px] sm:h-[440px] overflow-hidden">
        <img
          src={movie.backdropUrl}
          alt={movie.title}
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E14] via-[#0B0E14]/65 to-black/40" />

        {/* Top Floating Bar */}
        <div className="absolute top-4 inset-x-0 px-4 sm:px-6 flex items-center justify-between z-20">
          <button
            onClick={goBack}
            style={{
              backgroundColor: 'rgba(11, 14, 20, 0.75)',
              borderColor: tokens.border,
              color: '#F5F3EE',
            }}
            className="p-2.5 rounded-full border backdrop-blur-md hover:scale-105 transition-transform"
            title="Go Back"
          >
            <ArrowLeft size={18} />
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsShareModalOpen(true)}
              style={{
                backgroundColor: 'rgba(11, 14, 20, 0.75)',
                borderColor: tokens.border,
                color: '#F5F3EE',
              }}
              className="p-2.5 rounded-full border backdrop-blur-md hover:scale-105 transition-transform"
              title="Share Film"
            >
              <Share2 size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* 2. POSTER OVERLAP & METADATA SECTION */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 -mt-24 sm:-mt-32 relative z-10 space-y-6">
        <div className="flex flex-col sm:flex-row items-start gap-6">
          {/* Overlapping 2:3 Poster Frame */}
          <div
            style={{
              backgroundColor: tokens.surfaceElevated,
              borderColor: tokens.border,
            }}
            className="relative w-36 sm:w-48 aspect-[2/3] rounded-[22px] border overflow-hidden shadow-2xl flex-shrink-0 mx-auto sm:mx-0 ring-4 ring-black/40"
          >
            <img
              src={movie.posterUrl}
              alt={movie.title}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Title & Metadata Details */}
          <div className="flex-1 space-y-3 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
              <span
                style={{
                  backgroundColor: tokens.accent,
                  color: isDark ? '#0B0E14' : '#FFFFFF',
                }}
                className="text-[11px] font-mono-code font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full"
              >
                Restored Print
              </span>
              <span style={{ color: tokens.textSecondary }} className="text-xs font-mono-code">
                {movie.year} • {movie.runtimeMinutes} mins • {movie.ageRating} • {movie.country}
              </span>
            </div>

            <h1
              style={{ color: tokens.textPrimary }}
              className="font-display text-2xl sm:text-4xl font-extrabold leading-tight"
            >
              {movie.title}
            </h1>

            {movie.originalTitle && movie.originalTitle !== movie.title && (
              <p style={{ color: tokens.textSecondary }} className="text-xs sm:text-sm italic">
                Original Title: {movie.originalTitle}
              </p>
            )}

            {/* Rating and Genre Chips */}
            <div className="flex items-center justify-center sm:justify-start gap-3 flex-wrap pt-1">
              <div
                style={{
                  backgroundColor: isDark ? 'rgba(27, 32, 45, 0.9)' : 'rgba(243, 241, 234, 0.9)',
                  borderColor: tokens.border,
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-mono-code font-bold"
              >
                <Star size={13} className="fill-[#E8B34D] text-[#E8B34D]" />
                <span style={{ color: tokens.textPrimary }}>{movie.rating.toFixed(1)}</span>
                <span style={{ color: tokens.textSecondary }} className="font-normal text-[11px]">
                  ({(movie.voteCount / 1000).toFixed(0)}k votes)
                </span>
              </div>

              {movie.genres.map((g) => (
                <span
                  key={g}
                  style={{
                    backgroundColor: tokens.surface,
                    borderColor: tokens.border,
                    color: tokens.textSecondary,
                  }}
                  className="px-3 py-1 rounded-full border text-xs font-medium"
                >
                  {g}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 3. PRIMARY ACTION BAR (STICKY/PROMINENT) */}
        <div
          style={{
            backgroundColor: isDark ? 'rgba(19, 23, 34, 0.92)' : 'rgba(255, 255, 255, 0.92)',
            borderColor: tokens.border,
          }}
          className="p-3 sm:p-4 rounded-[24px] border backdrop-blur-md flex items-center gap-3 flex-wrap sm:flex-nowrap shadow-xl"
        >
          {/* Main Watch / Continue Watching Button */}
          <Button
            variant="primary"
            size="lg"
            className="flex-1 sm:flex-initial min-w-[180px]"
            onClick={() => navigate({ name: 'player', movieId: movie.id, fromTimeSeconds: currentProgressSeconds })}
            icon={<Play size={18} fill="currentColor" />}
          >
            {hasProgress ? `Continue from ${formatProgressTime(currentProgressSeconds)}` : 'Watch Film'}
          </Button>

          {/* Watchlist Action Toggle */}
          <Button
            variant={inWatchlist ? 'primary' : 'secondary'}
            size="lg"
            className="flex-1 sm:flex-initial"
            onClick={() => toggleWatchlist(movie.id)}
            icon={inWatchlist ? <Check size={18} /> : <Bookmark size={18} />}
          >
            {inWatchlist ? 'In Watchlist' : '+ Watchlist'}
          </Button>

          {/* Start Watch Party with this movie */}
          <Button
            variant="secondary"
            size="lg"
            className="flex-1 sm:flex-initial"
            onClick={() => createWatchParty(movie.id)}
            icon={<Users size={18} />}
          >
            Watch Party
          </Button>
        </div>

        {/* Sprocket Accent Divider */}
        <SprocketDivider count={28} />

        {/* 4. OVERVIEW SYNOPSIS */}
        <div className="space-y-2">
          <h3 style={{ color: tokens.textPrimary }} className="font-display text-lg font-bold">
            Synopsis
          </h3>
          <p
            style={{ color: tokens.textSecondary }}
            className="text-sm sm:text-base leading-relaxed font-normal max-w-3xl"
          >
            {movie.description}
          </p>
        </div>

        {/* 5. CAST & CREW SECTION */}
        <div className="space-y-3">
          <h3 style={{ color: tokens.textPrimary }} className="font-display text-lg font-bold">
            Principal Cast
          </h3>
          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
            {movie.cast.map((person) => (
              <div key={person.id} className="w-24 sm:w-28 flex-shrink-0 text-center space-y-1.5">
                <img
                  src={person.avatarUrl}
                  alt={person.name}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-full mx-auto object-cover ring-2 ring-[#E8B34D]/20 shadow-md"
                />
                <h4 style={{ color: tokens.textPrimary }} className="text-xs font-bold truncate">
                  {person.name}
                </h4>
                <p style={{ color: tokens.textSecondary }} className="text-[11px] truncate">
                  {person.character}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Crew Metadata List */}
        <div
          style={{ backgroundColor: tokens.surface, borderColor: tokens.border }}
          className="p-4 rounded-2xl border space-y-2 max-w-lg"
        >
          <div className="flex justify-between text-xs">
            <span style={{ color: tokens.textSecondary }}>Director</span>
            <span style={{ color: tokens.textPrimary }} className="font-bold">
              {movie.director}
            </span>
          </div>
          {movie.crew.map((c) => (
            <div key={c.id} className="flex justify-between text-xs">
              <span style={{ color: tokens.textSecondary }}>{c.role}</span>
              <span style={{ color: tokens.textPrimary }} className="font-medium">
                {c.name}
              </span>
            </div>
          ))}
        </div>

        {/* 6. TRAILER & ARCHIVAL FOOTAGE TEASER */}
        <div className="space-y-3">
          <h3 style={{ color: tokens.textPrimary }} className="font-display text-lg font-bold">
            Archival Preview & Teaser
          </h3>
          <div
            onClick={() => setIsTrailerModalOpen(true)}
            style={{
              borderColor: tokens.border,
              backgroundColor: tokens.surfaceElevated,
            }}
            className="relative w-full sm:max-w-md aspect-video rounded-[22px] border overflow-hidden cursor-pointer group shadow-lg"
          >
            <img
              src={movie.backdropUrl}
              alt="Trailer Preview"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors flex items-center justify-center">
              <div
                style={{ backgroundColor: tokens.accent, color: isDark ? '#0B0E14' : '#FFFFFF' }}
                className="p-4 rounded-full shadow-2xl group-hover:scale-110 transition-transform"
              >
                <Play size={24} fill="currentColor" />
              </div>
            </div>
            <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md text-[11px] font-mono-code text-white">
              Official Restoration Teaser (01:45)
            </div>
          </div>
        </div>

        {/* 7. SIMILAR RECOMMENDATIONS */}
        {similarMovies.length > 0 && (
          <div className="space-y-3 pt-4">
            <h3 style={{ color: tokens.textPrimary }} className="font-display text-lg font-bold">
              More Like This
            </h3>
            <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
              {similarMovies.map((sim) => (
                <MovieCard key={sim.id} movie={sim} variant="small" />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Trailer Modal Player */}
      <BottomSheet
        isOpen={isTrailerModalOpen}
        onClose={() => setIsTrailerModalOpen(false)}
        title={`${movie.title} — Restored Teaser`}
      >
        <div className="space-y-4">
          <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black flex items-center justify-center">
            <img
              src={movie.backdropUrl}
              alt="Trailer Playback"
              className="w-full h-full object-cover opacity-75"
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-[#E8B34D] text-[#0B0E14] flex items-center justify-center animate-pulse">
                <Play size={20} fill="currentColor" />
              </div>
              <p className="text-white text-xs font-mono-code">
                Simulated 4K Dolby Atmos Trailer Playback
              </p>
            </div>
          </div>

          <Button
            variant="primary"
            size="md"
            fullWidth
            onClick={() => {
              setIsTrailerModalOpen(false);
              navigate({ name: 'player', movieId: movie.id });
            }}
          >
            Stream Full Master Feature
          </Button>
        </div>
      </BottomSheet>

      {/* Share Target Modal */}
      <BottomSheet
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        title="Share Film Link"
      >
        <div className="space-y-4">
          <p style={{ color: tokens.textSecondary }} className="text-xs">
            Share this cinematic restored master with your circle or social media.
          </p>

          <div className="grid grid-cols-2 gap-3">
            {['Copy Link', 'Telegram', 'WhatsApp', 'Messenger'].map((platform) => (
              <button
                key={platform}
                onClick={handleShare}
                style={{
                  backgroundColor: tokens.surface,
                  borderColor: tokens.border,
                  color: tokens.textPrimary,
                }}
                className="py-3 px-4 rounded-xl border text-xs font-semibold hover:border-[#E8B34D] transition-colors text-center"
              >
                {platform}
              </button>
            ))}
          </div>
        </div>
      </BottomSheet>
    </div>
  );
};
