import React, { useState, useMemo } from 'react';
import { SlidersHorizontal, ArrowUpDown, X, Sparkles, Film, RotateCcw } from 'lucide-react';
import { Movie, FilterState } from '../../../types';
import { GENRE_LIST } from '../../../data/mockData';
import { useApp } from '../../../context/AppContext';
import { useTheme } from '../../../context/ThemeContext';
import { MovieCard } from '../../common/MovieCard';
import { BottomSheet } from '../../common/BottomSheet';
import { EmptyState } from '../../common/EmptyState';
import { Button } from '../../common/Button';

export const DiscoverScreen: React.FC = () => {
  const { movies, filterState, setFilterState, resetFilters } = useApp();
  const { tokens, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [isSortSheetOpen, setIsSortSheetOpen] = useState(false);

  // Temporary local state while sheet is open
  const [tempFilters, setTempFilters] = useState<FilterState>(filterState);

  const openFilterModal = () => {
    setTempFilters(filterState);
    setIsFilterSheetOpen(true);
  };

  const applyFilters = () => {
    setFilterState(tempFilters);
    setIsFilterSheetOpen(false);
  };

  // Filter & Sort Pipeline
  const filteredMovies = useMemo(() => {
    return movies.filter((movie) => {
      // Genre filter
      if (filterState.genres.length > 0 && !filterState.genres.includes('All')) {
        const matchesGenre = movie.genres.some((g) => filterState.genres.includes(g));
        if (!matchesGenre) return false;
      }

      // Year range filter
      if (movie.year < filterState.yearRange[0] || movie.year > filterState.yearRange[1]) {
        return false;
      }

      // Rating filter
      if (movie.rating < filterState.minRating) {
        return false;
      }

      // Runtime filter
      if (movie.runtimeMinutes > filterState.maxRuntimeMinutes) {
        return false;
      }

      // Language
      if (filterState.language !== 'All' && !movie.language.toLowerCase().includes(filterState.language.toLowerCase())) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      switch (filterState.sortBy) {
        case 'top_rated':
          return b.rating - a.rating;
        case 'newest':
          return b.year - a.year;
        case 'oldest':
          return a.year - b.year;
        case 'most_watched':
          return b.voteCount - a.voteCount;
        case 'popular':
        default:
          return (a.trendingRank || 99) - (b.trendingRank || 99);
      }
    });
  }, [movies, filterState]);

  // Active filter count (excluding defaults)
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filterState.genres.length > 0 && !filterState.genres.includes('All')) count++;
    if (filterState.minRating > 0) count++;
    if (filterState.maxRuntimeMinutes < 240) count++;
    if (filterState.yearRange[0] > 1900 || filterState.yearRange[1] < 2026) count++;
    if (filterState.language !== 'All') count++;
    return count;
  }, [filterState]);

  const removeGenreFilter = (genre: string) => {
    setFilterState((prev) => ({
      ...prev,
      genres: prev.genres.filter((g) => g !== genre).length ? prev.genres.filter((g) => g !== genre) : ['All'],
    }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6 pb-24">
      {/* Title & Quick Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 style={{ color: tokens.textPrimary }} className="font-display text-2xl sm:text-3xl font-extrabold">
            Catalogue & Archive
          </h1>
          <p style={{ color: tokens.textSecondary }} className="text-xs sm:text-sm mt-0.5">
            Discover restored masterpieces across eras and movements
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Filter Trigger Button */}
          <button
            onClick={openFilterModal}
            style={{
              backgroundColor: activeFilterCount > 0 ? tokens.accent : tokens.surface,
              borderColor: tokens.border,
              color: activeFilterCount > 0 ? (isDark ? '#0B0E14' : '#FFFFFF') : tokens.textPrimary,
            }}
            className="flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-semibold hover:scale-105 transition-all shadow-sm"
          >
            <SlidersHorizontal size={14} />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span
                style={{ backgroundColor: isDark ? '#0B0E14' : '#FFFFFF', color: tokens.accent }}
                className="w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-bold"
              >
                {activeFilterCount}
              </span>
            )}
          </button>

          {/* Sort Trigger Button */}
          <button
            onClick={() => setIsSortSheetOpen(true)}
            style={{
              backgroundColor: tokens.surface,
              borderColor: tokens.border,
              color: tokens.textPrimary,
            }}
            className="flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-semibold hover:border-[#E8B34D] transition-colors shadow-sm capitalize"
          >
            <ArrowUpDown size={14} />
            <span>Sort: {filterState.sortBy.replace('_', ' ')}</span>
          </button>
        </div>
      </div>

      {/* Horizontal Genre Fast-Filter Chips */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {GENRE_LIST.map((genre) => {
          const isSelected = filterState.genres.includes(genre);
          return (
            <button
              key={genre}
              onClick={() => {
                if (genre === 'All') {
                  setFilterState((prev) => ({ ...prev, genres: ['All'] }));
                } else {
                  setFilterState((prev) => {
                    const withoutAll = prev.genres.filter((g) => g !== 'All');
                    if (withoutAll.includes(genre)) {
                      const next = withoutAll.filter((g) => g !== genre);
                      return { ...prev, genres: next.length ? next : ['All'] };
                    } else {
                      return { ...prev, genres: [...withoutAll, genre] };
                    }
                  });
                }
              }}
              style={{
                backgroundColor: isSelected
                  ? isDark ? 'rgba(232, 179, 77, 0.15)' : 'rgba(196, 135, 42, 0.15)'
                  : tokens.surface,
                borderColor: isSelected ? tokens.accent : tokens.border,
                color: isSelected ? tokens.accent : tokens.textSecondary,
              }}
              className="px-3.5 py-1.5 rounded-full border text-xs font-medium whitespace-nowrap transition-all hover:scale-105 flex-shrink-0"
            >
              {genre}
            </button>
          );
        })}
      </div>

      {/* Applied Filters Removable Chips */}
      {activeFilterCount > 0 && (
        <div className="flex items-center gap-2 flex-wrap text-xs">
          <span style={{ color: tokens.textSecondary }} className="font-mono-code text-[11px]">
            Active filters:
          </span>

          {filterState.genres.filter((g) => g !== 'All').map((g) => (
            <span
              key={g}
              style={{ backgroundColor: tokens.surfaceElevated, borderColor: tokens.border, color: tokens.textPrimary }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border"
            >
              {g}
              <button onClick={() => removeGenreFilter(g)} className="hover:text-red-400">
                <X size={12} />
              </button>
            </span>
          ))}

          {filterState.minRating > 0 && (
            <span
              style={{ backgroundColor: tokens.surfaceElevated, borderColor: tokens.border, color: tokens.textPrimary }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border"
            >
              ★ {filterState.minRating}+
              <button
                onClick={() => setFilterState((prev) => ({ ...prev, minRating: 0 }))}
                className="hover:text-red-400"
              >
                <X size={12} />
              </button>
            </span>
          )}

          {filterState.maxRuntimeMinutes < 240 && (
            <span
              style={{ backgroundColor: tokens.surfaceElevated, borderColor: tokens.border, color: tokens.textPrimary }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border"
            >
              &lt; {filterState.maxRuntimeMinutes} mins
              <button
                onClick={() => setFilterState((prev) => ({ ...prev, maxRuntimeMinutes: 240 }))}
                className="hover:text-red-400"
              >
                <X size={12} />
              </button>
            </span>
          )}

          <button
            onClick={resetFilters}
            style={{ color: tokens.accent }}
            className="inline-flex items-center gap-1 text-xs font-semibold hover:underline ml-1"
          >
            <RotateCcw size={12} /> Clear all
          </button>
        </div>
      )}

      {/* Results Wall / Grid */}
      {filteredMovies.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
          {filteredMovies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} variant="medium" className="w-full" />
          ))}
        </div>
      ) : (
        /* Empty State for Discover */
        <EmptyState
          icon={<Film size={28} />}
          title="No movies match these filters"
          description="Try broadening your rating range or removing selected genre constraints."
          actionLabel="Clear filters"
          onAction={resetFilters}
        />
      )}

      {/* 1. FILTER CONTROLS BOTTOM SHEET */}
      <BottomSheet
        isOpen={isFilterSheetOpen}
        onClose={() => setIsFilterSheetOpen(false)}
        title="Refine Cinema Archive"
      >
        <div className="space-y-6">
          {/* Genre Multi-Select */}
          <div>
            <label style={{ color: tokens.textPrimary }} className="block text-xs font-semibold uppercase tracking-wider mb-2">
              Genres & Eras
            </label>
            <div className="flex flex-wrap gap-2">
              {GENRE_LIST.map((g) => {
                const isSelected = tempFilters.genres.includes(g);
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      if (g === 'All') {
                        setTempFilters((prev) => ({ ...prev, genres: ['All'] }));
                      } else {
                        setTempFilters((prev) => {
                          const withoutAll = prev.genres.filter((x) => x !== 'All');
                          if (withoutAll.includes(g)) {
                            const next = withoutAll.filter((x) => x !== g);
                            return { ...prev, genres: next.length ? next : ['All'] };
                          } else {
                            return { ...prev, genres: [...withoutAll, g] };
                          }
                        });
                      }
                    }}
                    style={{
                      backgroundColor: isSelected ? tokens.accent : tokens.surface,
                      borderColor: isSelected ? tokens.accent : tokens.border,
                      color: isSelected ? (isDark ? '#0B0E14' : '#FFFFFF') : tokens.textSecondary,
                    }}
                    className="px-3 py-1.5 rounded-full border text-xs font-medium transition-all"
                  >
                    {g}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Minimum Rating Slider */}
          <div>
            <div className="flex justify-between items-center mb-2 text-xs">
              <span style={{ color: tokens.textPrimary }} className="font-semibold uppercase tracking-wider">
                Minimum Rating
              </span>
              <span style={{ color: tokens.accent }} className="font-mono-code font-bold">
                {tempFilters.minRating > 0 ? `★ ${tempFilters.minRating.toFixed(1)}+` : 'Any Rating'}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="9"
              step="0.5"
              value={tempFilters.minRating}
              onChange={(e) => setTempFilters((prev) => ({ ...prev, minRating: parseFloat(e.target.value) }))}
              className="w-full accent-[#E8B34D] cursor-pointer"
            />
          </div>

          {/* Maximum Runtime Slider */}
          <div>
            <div className="flex justify-between items-center mb-2 text-xs">
              <span style={{ color: tokens.textPrimary }} className="font-semibold uppercase tracking-wider">
                Maximum Runtime
              </span>
              <span style={{ color: tokens.accent }} className="font-mono-code font-bold">
                {tempFilters.maxRuntimeMinutes} mins
              </span>
            </div>
            <input
              type="range"
              min="30"
              max="240"
              step="15"
              value={tempFilters.maxRuntimeMinutes}
              onChange={(e) => setTempFilters((prev) => ({ ...prev, maxRuntimeMinutes: parseInt(e.target.value) }))}
              className="w-full accent-[#E8B34D] cursor-pointer"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex gap-3">
            <Button
              variant="secondary"
              size="md"
              fullWidth
              onClick={() => setTempFilters({ ...tempFilters, minRating: 0, maxRuntimeMinutes: 240, genres: ['All'] })}
            >
              Reset
            </Button>
            <Button variant="primary" size="md" fullWidth onClick={applyFilters}>
              Apply Filters
            </Button>
          </div>
        </div>
      </BottomSheet>

      {/* 2. SORT CONTROLS BOTTOM SHEET */}
      <BottomSheet
        isOpen={isSortSheetOpen}
        onClose={() => setIsSortSheetOpen(false)}
        title="Sort Catalogue"
      >
        <div className="space-y-2">
          {[
            { id: 'popular', label: 'Trending & Popular' },
            { id: 'top_rated', label: 'Highest Rated (★ 10-0)' },
            { id: 'newest', label: 'Newest Release Year' },
            { id: 'oldest', label: 'Oldest Vintage First' },
            { id: 'most_watched', label: 'Most Watched Count' },
          ].map((option) => {
            const isSelected = filterState.sortBy === option.id;
            return (
              <button
                key={option.id}
                onClick={() => {
                  setFilterState((prev) => ({ ...prev, sortBy: option.id as any }));
                  setIsSortSheetOpen(false);
                }}
                style={{
                  backgroundColor: isSelected ? tokens.accent : tokens.surface,
                  color: isSelected ? (isDark ? '#0B0E14' : '#FFFFFF') : tokens.textPrimary,
                  borderColor: isSelected ? tokens.accent : tokens.border,
                }}
                className="w-full text-left px-4 py-3 rounded-2xl border text-sm font-semibold flex items-center justify-between transition-colors"
              >
                <span>{option.label}</span>
                {isSelected && <span className="text-xs font-mono-code font-bold">ACTIVE</span>}
              </button>
            );
          })}
        </div>
      </BottomSheet>
    </div>
  );
};
