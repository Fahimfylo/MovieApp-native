import React, { useState, useMemo } from 'react';
import {
  Bookmark,
  Heart,
  Clock,
  Plus,
  LayoutGrid,
  List as ListIcon,
  ArrowUpDown,
  Trash2,
  FolderPlus,
  Share2,
  Film,
} from 'lucide-react';
import { Movie } from '../../../types';
import { useApp } from '../../../context/AppContext';
import { useTheme } from '../../../context/ThemeContext';
import { MovieCard } from '../../common/MovieCard';
import { BottomSheet } from '../../common/BottomSheet';
import { EmptyState } from '../../common/EmptyState';
import { Button } from '../../common/Button';

type CollectionTab = 'all' | 'favorites' | 'watch_later' | string;

export const WatchlistScreen: React.FC = () => {
  const {
    movies,
    watchlistIds,
    favoriteIds,
    watchLaterIds,
    customCollections,
    toggleWatchlist,
    toggleFavorite,
    toggleWatchLater,
    createCustomCollection,
    removeMovieFromCollection,
    navigate,
    showToast,
  } = useApp();

  const { tokens, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const [activeTab, setActiveTab] = useState<CollectionTab>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'recent' | 'title' | 'rating'>('recent');
  const [isNewListOpen, setIsNewListOpen] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [newListDesc, setNewListDesc] = useState('');

  // Determine current active movie list
  const activeMovieIds = useMemo(() => {
    if (activeTab === 'all') return watchlistIds;
    if (activeTab === 'favorites') return favoriteIds;
    if (activeTab === 'watch_later') return watchLaterIds;
    const custom = customCollections.find((c) => c.id === activeTab);
    return custom ? custom.movieIds : [];
  }, [activeTab, watchlistIds, favoriteIds, watchLaterIds, customCollections]);

  // Filter movies and sort
  const displayMovies = useMemo(() => {
    const matched = movies.filter((m) => activeMovieIds.includes(m.id));

    return matched.sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'rating') return b.rating - a.rating;
      // Default: preserve order in array
      return activeMovieIds.indexOf(a.id) - activeMovieIds.indexOf(b.id);
    });
  }, [movies, activeMovieIds, sortBy]);

  const handleCreateList = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    createCustomCollection(newListName, newListDesc);
    setNewListName('');
    setNewListDesc('');
    setIsNewListOpen(false);
  };

  const handleRemove = (movieId: string) => {
    if (activeTab === 'all') toggleWatchlist(movieId);
    else if (activeTab === 'favorites') toggleFavorite(movieId);
    else if (activeTab === 'watch_later') toggleWatchLater(movieId);
    else {
      removeMovieFromCollection(activeTab, movieId);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6 pb-24">
      {/* Title and Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 style={{ color: tokens.textPrimary }} className="font-display text-2xl sm:text-3xl font-extrabold">
            My Cinema Vault
          </h1>
          <p style={{ color: tokens.textSecondary }} className="text-xs sm:text-sm mt-0.5">
            Your saved films, personal collections, and queue
          </p>
        </div>

        {/* View Toggle & New List Button */}
        <div className="flex items-center gap-2">
          {/* New List Action Button */}
          <button
            onClick={() => setIsNewListOpen(true)}
            style={{
              backgroundColor: tokens.surface,
              borderColor: tokens.border,
              color: tokens.accent,
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold hover:scale-105 transition-all shadow-sm"
          >
            <Plus size={14} />
            <span>New List</span>
          </button>

          {/* Grid vs List View Switcher */}
          <div
            style={{ backgroundColor: tokens.surface, borderColor: tokens.border }}
            className="flex items-center p-1 rounded-full border"
          >
            <button
              onClick={() => setViewMode('grid')}
              style={{
                backgroundColor: viewMode === 'grid' ? tokens.accent : 'transparent',
                color: viewMode === 'grid' ? (isDark ? '#0B0E14' : '#FFFFFF') : tokens.textSecondary,
              }}
              className="p-1.5 rounded-full transition-colors"
              title="Grid View"
            >
              <LayoutGrid size={14} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              style={{
                backgroundColor: viewMode === 'list' ? tokens.accent : 'transparent',
                color: viewMode === 'list' ? (isDark ? '#0B0E14' : '#FFFFFF') : tokens.textSecondary,
              }}
              className="p-1.5 rounded-full transition-colors"
              title="List View"
            >
              <ListIcon size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Segmented Tab Strip */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 border-b border-white/5">
        {[
          { id: 'all', label: `All Saved (${watchlistIds.length})`, icon: Bookmark },
          { id: 'favorites', label: `Favorites (${favoriteIds.length})`, icon: Heart },
          { id: 'watch_later', label: `Watch Later (${watchLaterIds.length})`, icon: Clock },
          ...customCollections.map((col) => ({
            id: col.id,
            label: `${col.name} (${col.movieIds.length})`,
            icon: FolderPlus,
          })),
        ].map((tab) => {
          const isSelected = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                backgroundColor: isSelected ? tokens.accent : tokens.surface,
                borderColor: isSelected ? tokens.accent : tokens.border,
                color: isSelected ? (isDark ? '#0B0E14' : '#FFFFFF') : tokens.textSecondary,
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-semibold whitespace-nowrap transition-all flex-shrink-0"
            >
              <Icon size={13} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Sort & Count Row */}
      {displayMovies.length > 0 && (
        <div className="flex items-center justify-between text-xs">
          <span style={{ color: tokens.textSecondary }} className="font-mono-code">
            Showing {displayMovies.length} {displayMovies.length === 1 ? 'title' : 'titles'}
          </span>

          <div className="flex items-center gap-2">
            <span style={{ color: tokens.textSecondary }}>Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              style={{
                backgroundColor: tokens.surface,
                borderColor: tokens.border,
                color: tokens.textPrimary,
              }}
              className="px-2.5 py-1 rounded-lg border text-xs font-medium focus:outline-none cursor-pointer"
            >
              <option value="recent">Recently Added</option>
              <option value="title">Title (A–Z)</option>
              <option value="rating">Rating (Highest)</option>
            </select>
          </div>
        </div>
      )}

      {/* Content: Grid or List */}
      {displayMovies.length > 0 ? (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
            {displayMovies.map((movie) => (
              <div key={movie.id} className="relative group">
                <MovieCard movie={movie} variant="medium" className="w-full" />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3 max-w-3xl">
            {displayMovies.map((movie) => (
              <div key={movie.id} className="relative group">
                <MovieCard movie={movie} variant="wide" showProgress />
              </div>
            ))}
          </div>
        )
      ) : (
        /* Empty State for Watchlist */
        <EmptyState
          icon={<Bookmark size={28} />}
          title="Nothing in this collection yet"
          description="Save films from the catalogue to build your private late-night screening queue."
          actionLabel="Browse Catalogue"
          onAction={() => navigate({ name: 'tabs', activeTab: 'discover' })}
        />
      )}

      {/* Create New List Modal */}
      <BottomSheet
        isOpen={isNewListOpen}
        onClose={() => setIsNewListOpen(false)}
        title="Create Custom Collection"
      >
        <form onSubmit={handleCreateList} className="space-y-4">
          <div>
            <label style={{ color: tokens.textSecondary }} className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
              Collection Name
            </label>
            <input
              type="text"
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              placeholder="e.g. 70s Neo-Noir Gems"
              style={{
                backgroundColor: tokens.surface,
                borderColor: tokens.border,
                color: tokens.textPrimary,
              }}
              className="w-full px-3.5 py-3 rounded-xl border text-sm focus:border-[#E8B34D] focus:outline-none"
              required
            />
          </div>

          <div>
            <label style={{ color: tokens.textSecondary }} className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
              Description (Optional)
            </label>
            <textarea
              value={newListDesc}
              onChange={(e) => setNewListDesc(e.target.value)}
              placeholder="What unites the films in this collection?"
              rows={3}
              style={{
                backgroundColor: tokens.surface,
                borderColor: tokens.border,
                color: tokens.textPrimary,
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:border-[#E8B34D] focus:outline-none resize-none"
            />
          </div>

          <div className="pt-2">
            <Button variant="primary" size="lg" fullWidth type="submit">
              Save Collection
            </Button>
          </div>
        </form>
      </BottomSheet>
    </div>
  );
};
