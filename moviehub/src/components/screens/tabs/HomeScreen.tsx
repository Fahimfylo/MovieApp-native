import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Play, Plus, Check, Info, Flame, Sparkles, Trophy, Calendar, Clock, ChevronRight } from 'lucide-react';
import { Movie } from '../../../types';
import { useApp } from '../../../context/AppContext';
import { useTheme } from '../../../context/ThemeContext';
import { BentoCard } from '../../common/BentoCard';
import { MovieCard } from '../../common/MovieCard';
import { SprocketDivider } from '../../common/SprocketDivider';
import { BentoSkeleton } from '../../common/SkeletonLoader';
import { Button } from '../../common/Button';

export const HomeScreen: React.FC = () => {
  const { movies, navigate, isInWatchlist, toggleWatchlist, movieProgress } = useApp();
  const { tokens, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const [loading, setLoading] = useState(true);

  // Simulated 800ms skeleton transition for initial load demonstration
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 700);
    return () => clearInterval(timer);
  }, []);

  const featuredMovie = movies.find((m) => m.isFeatured) || movies[0];
  const continueWatchingMovies = movies.filter((m) => movieProgress[m.id] || m.partialProgressSeconds);
  const trendingMovies = [...movies].sort((a, b) => (a.trendingRank || 99) - (b.trendingRank || 99));
  const topRatedMovies = [...movies].sort((a, b) => b.rating - a.rating);
  const upcomingMovies = movies.filter((m) => m.isUpcoming);
  const popularMovies = movies.slice(0, 6);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <BentoSkeleton />
      </div>
    );
  }

  if (!featuredMovie) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="text-center py-20 text-gray-500">
          <p>No movies available. The backend may be loading content.</p>
        </div>
      </div>
    );
  }

  const isHeroInWatchlist = isInWatchlist(featuredMovie.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-8 pb-24">
      {/* 1. HERO / FEATURED BENTO CARD */}
      <section>
        <BentoCard
          size="featured"
          className="relative min-h-[380px] sm:min-h-[460px] flex flex-col justify-end p-0 border-none group"
        >
          {/* Parallax Backdrop Image */}
          <div
            className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 ease-out group-hover:scale-105"
            style={{ backgroundImage: `url('${featuredMovie.backdropUrl}')` }}
          />
          {/* Cinematic Vignette */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E14] via-[#0B0E14]/75 to-black/30" />

          {/* Hero Content Overlay */}
          <div className="relative z-10 p-6 sm:p-10 max-w-2xl space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                style={{
                  backgroundColor: tokens.accent,
                  color: isDark ? '#0B0E14' : '#FFFFFF',
                }}
                className="text-[11px] font-mono-code font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full"
              >
                Featured Restored Print
              </span>
              <span
                style={{
                  backgroundColor: isDark ? 'rgba(27, 32, 45, 0.85)' : 'rgba(243, 241, 234, 0.85)',
                  borderColor: tokens.border,
                  color: tokens.textPrimary,
                }}
                className="text-[11px] font-mono-code font-bold px-2 py-0.5 rounded-full border backdrop-blur-md"
              >
                ★ {featuredMovie.rating.toFixed(1)} / 10
              </span>
              <span style={{ color: tokens.textSecondary }} className="text-xs font-mono-code">
                {featuredMovie.year} • {featuredMovie.runtimeMinutes}m • {featuredMovie.ageRating}
              </span>
            </div>

            <h1
              style={{ color: tokens.textPrimary }}
              className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight"
            >
              {featuredMovie.title}
            </h1>

            {featuredMovie.featuredQuote && (
              <p
                style={{ color: tokens.accent }}
                className="font-display italic text-sm sm:text-base opacity-90"
              >
                "{featuredMovie.featuredQuote}"
              </p>
            )}

            <p
              style={{ color: tokens.textSecondary }}
              className="text-xs sm:text-sm line-clamp-2 leading-relaxed max-w-xl font-normal"
            >
              {featuredMovie.description}
            </p>

            {/* Hero Three Actions */}
            <div className="flex items-center gap-3 pt-2 flex-wrap">
              <Button
                variant="primary"
                size="md"
                onClick={() => navigate({ name: 'player', movieId: featuredMovie.id })}
                icon={<Play size={16} fill="currentColor" />}
              >
                Watch
              </Button>

              <Button
                variant="glass"
                size="md"
                onClick={() => toggleWatchlist(featuredMovie.id)}
                icon={isHeroInWatchlist ? <Check size={16} /> : <Plus size={16} />}
              >
                {isHeroInWatchlist ? 'In Watchlist' : '+ Watchlist'}
              </Button>

              <Button
                variant="secondary"
                size="md"
                onClick={() => navigate({ name: 'movie_details', movieId: featuredMovie.id })}
                icon={<Info size={16} />}
              >
                More Details
              </Button>
            </div>
          </div>
        </BentoCard>

        {/* Sprocket-Rule Divider Directly Beneath Hero Section */}
        <div className="mt-4">
          <SprocketDivider count={32} />
        </div>
      </section>

      {/* 2. CONTINUE WATCHING CAROUSEL */}
      {continueWatchingMovies.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock size={18} style={{ color: tokens.accent }} />
              <h3 style={{ color: tokens.textPrimary }} className="font-display text-lg sm:text-xl font-bold">
                Continue Watching
              </h3>
            </div>
          </div>

          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
            {continueWatchingMovies.map((movie) => (
              <div key={movie.id} className="w-72 sm:w-80 flex-shrink-0">
                <MovieCard movie={movie} variant="wide" showProgress />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. TRENDING ROW */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame size={18} style={{ color: tokens.accent }} />
            <h3 style={{ color: tokens.textPrimary }} className="font-display text-lg sm:text-xl font-bold">
              Trending Now
            </h3>
          </div>
          <button
            onClick={() => navigate({ name: 'tabs', activeTab: 'discover' })}
            style={{ color: tokens.accent }}
            className="text-xs font-semibold flex items-center gap-0.5 hover:underline"
          >
            Explore all <ChevronRight size={14} />
          </button>
        </div>

        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
          {trendingMovies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} variant="medium" />
          ))}
        </div>
      </section>

      {/* 4. RECOMMENDED FOR YOU (BENTO MIXED-SIZE GRID) */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles size={18} style={{ color: tokens.accent }} />
          <h3 style={{ color: tokens.textPrimary }} className="font-display text-lg sm:text-xl font-bold">
            Curated Recommendations
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Main Large Bento Item */}
          <BentoCard
            size="medium"
            onClick={() => navigate({ name: 'movie_details', movieId: movies[4].id })}
            className="p-0 min-h-[220px] relative flex flex-col justify-end group"
          >
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
              style={{ backgroundImage: `url('${movies[4].backdropUrl}')` }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E14] via-[#0B0E14]/60 to-transparent" />
            <div className="relative z-10 p-5 space-y-1.5">
              <span style={{ color: tokens.accent }} className="text-[10px] font-mono-code font-bold uppercase tracking-wider">
                ATMOSPHERIC SCI-FI
              </span>
              <h4 style={{ color: tokens.textPrimary }} className="font-display text-xl font-bold">
                {movies[4].title}
              </h4>
              <p style={{ color: tokens.textSecondary }} className="text-xs line-clamp-1">
                {movies[4].description}
              </p>
            </div>
          </BentoCard>

          {/* Secondary Bento Item */}
          <BentoCard
            size="medium"
            onClick={() => navigate({ name: 'movie_details', movieId: movies[2].id })}
            className="p-0 min-h-[220px] relative flex flex-col justify-end group"
          >
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
              style={{ backgroundImage: `url('${movies[2].backdropUrl}')` }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E14] via-[#0B0E14]/60 to-transparent" />
            <div className="relative z-10 p-5 space-y-1.5">
              <span style={{ color: tokens.accent }} className="text-[10px] font-mono-code font-bold uppercase tracking-wider">
                GOLDEN AGE COMEDY
              </span>
              <h4 style={{ color: tokens.textPrimary }} className="font-display text-xl font-bold">
                {movies[2].title}
              </h4>
              <p style={{ color: tokens.textSecondary }} className="text-xs line-clamp-1">
                {movies[2].description}
              </p>
            </div>
          </BentoCard>

          {/* Live Watch Party Promo Bento */}
          <BentoCard
            size="medium"
            onClick={() => navigate({ name: 'tabs', activeTab: 'parties' })}
            elevated
            className="p-6 flex flex-col justify-between"
          >
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E8B34D]/10 text-[#E8B34D] text-[11px] font-mono-code font-semibold mb-3">
                <span className="w-2 h-2 rounded-full bg-[#5FBF8A] animate-pulse" />
                <span>2 ROOMS ACTIVE NOW</span>
              </div>
              <h4 style={{ color: tokens.textPrimary }} className="font-display text-xl font-bold mb-1">
                Synchronized Screenings
              </h4>
              <p style={{ color: tokens.textSecondary }} className="text-xs leading-relaxed">
                Join or host late-night watch parties with synchronized playback and live chat.
              </p>
            </div>
            <div className="pt-4">
              <Button variant="primary" size="sm" fullWidth>
                Browse Watch Rooms
              </Button>
            </div>
          </BentoCard>
        </div>
      </section>

      {/* 5. TOP RATED */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy size={18} style={{ color: tokens.accent }} />
            <h3 style={{ color: tokens.textPrimary }} className="font-display text-lg sm:text-xl font-bold">
              Critically Acclaimed
            </h3>
          </div>
        </div>

        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
          {topRatedMovies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} variant="small" />
          ))}
        </div>
      </section>

      {/* 6. UPCOMING RESTORATIONS */}
      {upcomingMovies.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar size={18} style={{ color: tokens.accent }} />
              <h3 style={{ color: tokens.textPrimary }} className="font-display text-lg sm:text-xl font-bold">
                Upcoming Master Releases
              </h3>
            </div>
          </div>

          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
            {upcomingMovies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} variant="medium" />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
