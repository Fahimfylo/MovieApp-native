import React, { useState, useEffect, useRef } from 'react';
import { Search as SearchIcon, X, Clock, Film, User, Clapperboard, Trash2 } from 'lucide-react';
import { Movie } from '../../../types';
import { useApp } from '../../../context/AppContext';
import { useTheme } from '../../../context/ThemeContext';
import { ListSkeleton } from '../../common/SkeletonLoader';
import { EmptyState } from '../../common/EmptyState';

export const SearchScreen: React.FC = () => {
  const { movies, navigate, recentSearches, addRecentSearch, removeRecentSearch, clearRecentSearches } = useApp();
  const { tokens, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Debounce query
  useEffect(() => {
    if (!query.trim()) {
      setDebouncedQuery('');
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const handler = setTimeout(() => {
      setDebouncedQuery(query.trim());
      setIsSearching(false);
    }, 280);

    return () => clearTimeout(handler);
  }, [query]);

  // Search matching across: title, director, cast names, genres
  const searchResults = React.useMemo(() => {
    if (!debouncedQuery) return [];
    const q = debouncedQuery.toLowerCase();

    return movies.filter((m) => {
      const matchTitle = m.title.toLowerCase().includes(q);
      const matchDirector = m.director.toLowerCase().includes(q);
      const matchCast = m.cast.some((c) => c.name.toLowerCase().includes(q) || c.character.toLowerCase().includes(q));
      const matchGenre = m.genres.some((g) => g.toLowerCase().includes(q));
      return matchTitle || matchDirector || matchCast || matchGenre;
    });
  }, [movies, debouncedQuery]);

  const handleSelectMovie = (movie: Movie) => {
    addRecentSearch(query.trim() || movie.title);
    navigate({ name: 'movie_details', movieId: movie.id });
  };

  const handleRecentClick = (recentText: string) => {
    setQuery(recentText);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6 pb-24">
      {/* Prominent Search Input Box */}
      <div
        style={{
          backgroundColor: tokens.surfaceElevated,
          borderColor: tokens.border,
        }}
        className="flex items-center gap-3 px-4 py-3.5 rounded-[22px] border shadow-lg focus-within:border-[#E8B34D] transition-all"
      >
        <SearchIcon size={20} style={{ color: query ? tokens.accent : tokens.textSecondary }} className="flex-shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by film title, director, actor, or genre..."
          style={{ color: tokens.textPrimary }}
          className="w-full bg-transparent text-sm sm:text-base focus:outline-none placeholder:text-gray-500 font-medium"
        />
        {query && (
          <button
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            style={{ color: tokens.textSecondary }}
            className="p-1 rounded-full hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* STATE 1: Empty Query -> Show Recent Searches & Popular Tags */}
      {!query.trim() && (
        <div className="space-y-6">
          {recentSearches.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock size={15} style={{ color: tokens.textSecondary }} />
                  <h3 style={{ color: tokens.textPrimary }} className="text-xs font-semibold uppercase tracking-wider">
                    Recent Searches
                  </h3>
                </div>
                <button
                  onClick={clearRecentSearches}
                  style={{ color: tokens.textSecondary }}
                  className="text-xs hover:text-red-400 flex items-center gap-1 transition-colors"
                >
                  <Trash2 size={13} /> Clear all
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {recentSearches.map((item) => (
                  <div
                    key={item}
                    style={{
                      backgroundColor: tokens.surface,
                      borderColor: tokens.border,
                      color: tokens.textPrimary,
                    }}
                    className="flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-full border text-xs font-medium hover:border-[#E8B34D] transition-colors cursor-pointer group"
                    onClick={() => handleRecentClick(item)}
                  >
                    <span>{item}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeRecentSearch(item);
                      }}
                      className="text-gray-500 group-hover:text-red-400 p-0.5 rounded-full"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Discover Categories */}
          <div className="space-y-3">
            <h3 style={{ color: tokens.textPrimary }} className="text-xs font-semibold uppercase tracking-wider">
              Explore by Movement & Era
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { title: 'German Expressionism', count: '1920–1930', icon: Film },
                { title: 'Film Noir Classics', count: '1940–1959', icon: Clapperboard },
                { title: 'Sci-Fi Speculative', count: '1960–Present', icon: Film },
                { title: 'Silent Era Monuments', count: '1900–1929', icon: Clapperboard },
                { title: 'Atmospheric Thrillers', count: 'Modern', icon: Film },
                { title: 'Criterion Restorations', count: '4K Masters', icon: Clapperboard },
              ].map((cat) => {
                const Icon = cat.icon;
                return (
                  <div
                    key={cat.title}
                    onClick={() => setQuery(cat.title)}
                    style={{
                      backgroundColor: tokens.surface,
                      borderColor: tokens.border,
                    }}
                    className="p-3.5 rounded-[18px] border hover:border-[#E8B34D] cursor-pointer transition-all flex items-center gap-3 group"
                  >
                    <div
                      style={{
                        backgroundColor: isDark ? 'rgba(232, 179, 77, 0.1)' : 'rgba(196, 135, 42, 0.1)',
                        color: tokens.accent,
                      }}
                      className="p-2.5 rounded-xl flex-shrink-0 group-hover:scale-105 transition-transform"
                    >
                      <Icon size={16} />
                    </div>
                    <div>
                      <h4 style={{ color: tokens.textPrimary }} className="text-xs sm:text-sm font-bold truncate">
                        {cat.title}
                      </h4>
                      <p style={{ color: tokens.textSecondary }} className="text-[10px] font-mono-code">
                        {cat.count}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* STATE 2: Searching Skeleton */}
      {isSearching && (
        <div className="space-y-4">
          <p style={{ color: tokens.textSecondary }} className="text-xs font-mono-code">
            Scanning cinema archives for "{query}"...
          </p>
          <ListSkeleton count={4} />
        </div>
      )}

      {/* STATE 3: Search Results List */}
      {!isSearching && debouncedQuery && searchResults.length > 0 && (
        <div className="space-y-3">
          <p style={{ color: tokens.textSecondary }} className="text-xs font-mono-code">
            Found {searchResults.length} {searchResults.length === 1 ? 'film match' : 'film matches'}
          </p>

          <div className="space-y-3">
            {searchResults.map((movie) => (
              <div
                key={movie.id}
                onClick={() => handleSelectMovie(movie)}
                style={{
                  backgroundColor: tokens.surface,
                  borderColor: tokens.border,
                }}
                className="flex items-center gap-4 p-3.5 rounded-[20px] border cursor-pointer hover:border-[#E8B34D] transition-all group"
              >
                {/* Poster thumb */}
                <div className="relative w-16 sm:w-20 aspect-[2/3] flex-shrink-0 rounded-[14px] overflow-hidden bg-black/20">
                  <img
                    src={movie.posterUrl}
                    alt={movie.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      style={{
                        backgroundColor: isDark ? 'rgba(232, 179, 77, 0.1)' : 'rgba(196, 135, 42, 0.1)',
                        color: tokens.accent,
                      }}
                      className="text-[10px] font-mono-code font-bold uppercase tracking-wider px-2 py-0.5 rounded-md"
                    >
                      Film
                    </span>
                    <span style={{ color: tokens.textSecondary }} className="text-xs font-mono-code">
                      {movie.year} • {movie.runtimeMinutes}m
                    </span>
                  </div>

                  <h4
                    style={{ color: tokens.textPrimary }}
                    className="font-display text-base font-bold truncate group-hover:text-[#E8B34D] transition-colors"
                  >
                    {movie.title}
                  </h4>

                  <p style={{ color: tokens.textSecondary }} className="text-xs line-clamp-1 mt-0.5">
                    Directed by <strong className="font-semibold text-white/80">{movie.director}</strong> • Stars {movie.cast[0]?.name || 'Ensemble'}
                  </p>

                  <div className="flex gap-1.5 mt-2 flex-wrap">
                    {movie.genres.map((g) => (
                      <span
                        key={g}
                        style={{ backgroundColor: tokens.surfaceElevated, color: tokens.textSecondary }}
                        className="text-[10px] px-2 py-0.5 rounded-full"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="text-right flex-shrink-0 pr-2">
                  <span style={{ color: tokens.accent }} className="text-xs font-mono-code font-bold">
                    ★ {movie.rating.toFixed(1)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STATE 4: No Results Empty State */}
      {!isSearching && debouncedQuery && searchResults.length === 0 && (
        <EmptyState
          icon={<Film size={28} />}
          title={`No results for "${debouncedQuery}"`}
          description="Check your spelling, or try searching for broader keywords like director names, genres, or eras."
          actionLabel="Clear search"
          onAction={() => setQuery('')}
        />
      )}
    </div>
  );
};
