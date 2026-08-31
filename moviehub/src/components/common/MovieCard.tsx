import React from 'react';
import { motion } from 'motion/react';
import { Star, Bookmark, Check, Play, Clock } from 'lucide-react';
import { Movie } from '../../types';
import { useTheme } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';

interface MovieCardProps {
  movie: Movie;
  variant?: 'small' | 'medium' | 'wide' | 'compact';
  showProgress?: boolean;
  onSelect?: (movie: Movie) => void;
  className?: string;
}

export const MovieCard: React.FC<MovieCardProps> = ({
  movie,
  variant = 'medium',
  showProgress = false,
  onSelect,
  className = '',
}) => {
  const { tokens, resolvedTheme } = useTheme();
  const { isInWatchlist, toggleWatchlist, navigate, movieProgress } = useApp();
  const isDark = resolvedTheme === 'dark';

  const inWatchlist = isInWatchlist(movie.id);
  const currentProgress = movieProgress[movie.id] || movie.partialProgressSeconds || 0;
  const totalDuration = movie.totalDurationSeconds || movie.runtimeMinutes * 60;
  const progressPercent = Math.min(100, Math.round((currentProgress / totalDuration) * 100));

  const formatRemaining = (remainingSec: number) => {
    const hours = Math.floor(remainingSec / 3600);
    const mins = Math.floor((remainingSec % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${mins}m remaining`;
    }
    return `${mins}m remaining`;
  };

  const handleCardClick = () => {
    if (onSelect) {
      onSelect(movie);
    } else {
      navigate({ name: 'movie_details', movieId: movie.id });
    }
  };

  if (variant === 'wide') {
    return (
      <motion.div
        whileTap={{ scale: 0.98 }}
        whileHover={{ y: -2 }}
        onClick={handleCardClick}
        style={{
          backgroundColor: tokens.surface,
          borderColor: tokens.border,
        }}
        className={`flex items-center gap-4 p-3 rounded-[20px] border cursor-pointer group transition-all ${className}`}
      >
        <div className="relative w-20 aspect-[2/3] flex-shrink-0 rounded-[14px] overflow-hidden bg-black/20">
          <img
            src={movie.posterUrl}
            alt={movie.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
          {movie.rating && (
            <div
              style={{ backgroundColor: isDark ? 'rgba(11, 14, 20, 0.85)' : 'rgba(255, 255, 255, 0.9)' }}
              className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded-md flex items-center gap-1 text-[10px] font-mono-code font-semibold"
            >
              <Star size={10} className="fill-[#E8B34D] text-[#E8B34D]" />
              <span>{movie.rating.toFixed(1)}</span>
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0 pr-2">
          <div className="flex items-center gap-2 mb-1">
            <span
              style={{ color: tokens.accent }}
              className="text-[11px] font-mono-code uppercase tracking-wider font-semibold"
            >
              {movie.genres[0] || 'Film'}
            </span>
            <span style={{ color: tokens.textSecondary }} className="text-[11px]">
              • {movie.year}
            </span>
          </div>

          <h4
            style={{ color: tokens.textPrimary }}
            className="font-display text-base font-bold truncate group-hover:text-[#E8B34D] transition-colors"
          >
            {movie.title}
          </h4>

          <p
            style={{ color: tokens.textSecondary }}
            className="text-xs line-clamp-1 mt-0.5 font-normal"
          >
            Dir. {movie.director}
          </p>

          {showProgress && currentProgress > 0 && (
            <div className="mt-2.5">
              <div className="flex justify-between items-center text-[10px] font-mono-code mb-1">
                <span style={{ color: tokens.accent }}>{progressPercent}%</span>
                <span style={{ color: tokens.textSecondary }}>
                  {formatRemaining(totalDuration - currentProgress)}
                </span>
              </div>
              <div
                style={{ backgroundColor: tokens.border }}
                className="w-full h-1 rounded-full overflow-hidden"
              >
                <div
                  style={{ width: `${progressPercent}%`, backgroundColor: tokens.accent }}
                  className="h-full rounded-full"
                />
              </div>
            </div>
          )}
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWatchlist(movie.id);
          }}
          style={{
            backgroundColor: inWatchlist ? tokens.accent : 'transparent',
            borderColor: tokens.border,
            color: inWatchlist ? (isDark ? '#0B0E14' : '#FFFFFF') : tokens.textSecondary,
          }}
          className="p-2 rounded-full border hover:scale-105 transition-all flex-shrink-0 mr-1"
          title={inWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}
        >
          {inWatchlist ? <Check size={14} strokeWidth={2.5} /> : <Bookmark size={14} />}
        </button>
      </motion.div>
    );
  }

  // Standard Poster Cards (small / medium)
  const isSmall = variant === 'small';

  return (
    <motion.div
      whileTap={{ scale: 0.97 }}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      onClick={handleCardClick}
      className={`group relative flex flex-col flex-shrink-0 cursor-pointer ${
        isSmall ? 'w-32 sm:w-36' : 'w-40 sm:w-48'
      } ${className}`}
    >
      {/* 2:3 Poster Frame */}
      <div
        style={{
          borderColor: tokens.border,
          backgroundColor: tokens.surface,
        }}
        className="relative w-full aspect-[2/3] rounded-[18px] border overflow-hidden transition-all shadow-sm"
      >
        <img
          src={movie.posterUrl}
          alt={movie.title}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          loading="lazy"
        />

        {/* Subtle Dark Gradient Overlay at Bottom */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-70 group-hover:opacity-50 transition-opacity" />

        {/* Rating Badge or Upcoming Badge */}
        <div className="absolute top-2 left-2 flex items-center gap-1">
          {movie.isUpcoming ? (
            <span
              style={{
                backgroundColor: isDark ? 'rgba(11, 14, 20, 0.85)' : 'rgba(255, 255, 255, 0.9)',
                color: tokens.accent,
                borderColor: tokens.border,
              }}
              className="text-[10px] font-mono-code font-bold px-2 py-0.5 rounded-full border backdrop-blur-md"
            >
              Upcoming
            </span>
          ) : (
            <span
              style={{
                backgroundColor: isDark ? 'rgba(11, 14, 20, 0.85)' : 'rgba(255, 255, 255, 0.9)',
                color: tokens.textPrimary,
                borderColor: tokens.border,
              }}
              className="flex items-center gap-1 text-[11px] font-mono-code font-bold px-2 py-0.5 rounded-full border backdrop-blur-md"
            >
              <Star size={11} className="fill-[#E8B34D] text-[#E8B34D]" />
              {movie.rating.toFixed(1)}
            </span>
          )}
        </div>

        {/* Quick Bookmark Action */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWatchlist(movie.id);
          }}
          style={{
            backgroundColor: inWatchlist ? tokens.accent : 'rgba(19, 23, 34, 0.75)',
            borderColor: tokens.border,
            color: inWatchlist ? (isDark ? '#0B0E14' : '#FFFFFF') : '#F5F3EE',
          }}
          className="absolute top-2 right-2 p-1.5 rounded-full border backdrop-blur-md opacity-80 group-hover:opacity-100 hover:scale-110 transition-all z-10"
          title={inWatchlist ? 'In Watchlist' : 'Add to Watchlist'}
        >
          {inWatchlist ? <Check size={13} strokeWidth={2.5} /> : <Bookmark size={13} />}
        </button>

        {/* Quick Play Overlay on Hover */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/30">
          <div
            style={{ backgroundColor: tokens.accent, color: isDark ? '#0B0E14' : '#FFFFFF' }}
            className="p-3 rounded-full shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform"
          >
            <Play size={18} fill="currentColor" />
          </div>
        </div>

        {/* Continue Watching Progress Bar on Poster */}
        {showProgress && currentProgress > 0 && (
          <div className="absolute bottom-0 inset-x-0 bg-black/60 backdrop-blur-sm p-1.5">
            <div className="flex justify-between items-center text-[9px] font-mono-code text-[#F5F3EE] mb-1">
              <span>{formatRemaining(totalDuration - currentProgress)}</span>
            </div>
            <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden">
              <div
                style={{ width: `${progressPercent}%`, backgroundColor: tokens.accent }}
                className="h-full rounded-full"
              />
            </div>
          </div>
        )}
      </div>

      {/* Metadata underneath poster */}
      <div className="mt-2.5 px-0.5">
        <h4
          style={{ color: tokens.textPrimary }}
          className="font-display font-bold text-sm sm:text-base leading-snug truncate group-hover:text-[#E8B34D] transition-colors"
        >
          {movie.title}
        </h4>

        <div className="flex items-center justify-between text-[11px] mt-0.5 font-mono-code">
          <span style={{ color: tokens.textSecondary }}>{movie.year}</span>
          <span style={{ color: tokens.textSecondary }}>{movie.runtimeMinutes}m</span>
        </div>
      </div>
    </motion.div>
  );
};
