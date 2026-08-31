import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Movie } from '../../types';
import { useTheme } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';

interface MovieCardProps {
  movie: Movie;
  variant?: 'small' | 'medium' | 'wide' | 'compact';
  showProgress?: boolean;
  onPress?: () => void;
}

export const MovieCard: React.FC<MovieCardProps> = ({
  movie,
  variant = 'medium',
  showProgress = false,
  onPress,
}) => {
  const { tokens, resolvedTheme } = useTheme();
  const { isInWatchlist, toggleWatchlist, movieProgress } = useApp();
  const isDark = resolvedTheme === 'dark';
  const inWatchlist = isInWatchlist(movie.id);
  const currentProgress = movieProgress[movie.id] || movie.partialProgressSeconds || 0;
  const totalDuration = movie.totalDurationSeconds || movie.runtimeMinutes * 60;
  const progressPercent = Math.min(100, Math.round((currentProgress / totalDuration) * 100));

  const formatRemaining = (remainingSec: number) => {
    const hours = Math.floor(remainingSec / 3600);
    const mins = Math.floor((remainingSec % 3600) / 60);
    return hours > 0 ? `${hours}h ${mins}m left` : `${mins}m left`;
  };

  if (variant === 'wide') {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.8}
        style={[styles.wideCard, { backgroundColor: tokens.surface, borderColor: tokens.border }]}
      >
        <View style={[styles.widePoster, { borderColor: tokens.border }]}>
          <Image source={{ uri: movie.posterUrl }} style={styles.widePosterImage} />
          {movie.rating > 0 && (
            <View style={[styles.ratingBadge, { backgroundColor: isDark ? 'rgba(11,14,20,0.85)' : 'rgba(255,255,255,0.9)' }]}>
              <Ionicons name="star" size={10} color={tokens.accent} />
              <Text style={[styles.ratingText, { color: tokens.textPrimary }]}>{movie.rating.toFixed(1)}</Text>
            </View>
          )}
        </View>
        <View style={styles.wideInfo}>
          <Text style={[styles.genreText, { color: tokens.accent }]}>{movie.genres[0] || 'Film'}</Text>
          <Text style={[styles.movieTitle, { color: tokens.textPrimary }]} numberOfLines={1}>{movie.title}</Text>
          <Text style={[styles.directorText, { color: tokens.textSecondary }]} numberOfLines={1}>Dir. {movie.director}</Text>
          {showProgress && currentProgress > 0 && (
            <View style={styles.progressContainer}>
              <Text style={[styles.progressPercent, { color: tokens.accent }]}>{progressPercent}%</Text>
              <Text style={[styles.progressRemaining, { color: tokens.textSecondary }]}>{formatRemaining(totalDuration - currentProgress)}</Text>
              <View style={[styles.progressTrack, { backgroundColor: tokens.border }]}>
                <View style={[styles.progressBar, { width: `${progressPercent}%`, backgroundColor: tokens.accent }]} />
              </View>
            </View>
          )}
        </View>
        <TouchableOpacity
          onPress={() => toggleWatchlist(movie.id)}
          style={[styles.watchlistBtn, {
            backgroundColor: inWatchlist ? tokens.accent : 'transparent',
            borderColor: tokens.border,
          }]}
        >
          <Ionicons
            name={inWatchlist ? 'checkmark' : 'bookmark-outline'}
            size={14}
            color={inWatchlist ? (isDark ? '#0B0E14' : '#FFFFFF') : tokens.textSecondary}
          />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  }

  const isSmall = variant === 'small';
  const cardWidth = isSmall ? 130 : 155;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[styles.posterCard, { width: cardWidth }]}
    >
      <View style={[styles.posterFrame, { borderColor: tokens.border, backgroundColor: tokens.surface }]}>
        <Image source={{ uri: movie.posterUrl }} style={styles.posterImage} />
        <View style={styles.posterOverlay} />
        <View style={[styles.topBadge, { backgroundColor: isDark ? 'rgba(11,14,20,0.85)' : 'rgba(255,255,255,0.9)', borderColor: tokens.border }]}>
          {movie.isUpcoming ? (
            <Text style={[styles.badgeText, { color: tokens.accent }]}>Upcoming</Text>
          ) : (
            <View style={styles.badgeRow}>
              <Ionicons name="star" size={11} color={tokens.accent} />
              <Text style={[styles.badgeText, { color: tokens.textPrimary }]}>{movie.rating.toFixed(1)}</Text>
            </View>
          )}
        </View>
        <TouchableOpacity
          onPress={() => toggleWatchlist(movie.id)}
          style={[styles.bookmarkBtn, { backgroundColor: inWatchlist ? tokens.accent : 'rgba(19,23,34,0.75)', borderColor: tokens.border }]}
        >
          <Ionicons
            name={inWatchlist ? 'checkmark' : 'bookmark-outline'}
            size={13}
            color={inWatchlist ? (isDark ? '#0B0E14' : '#FFFFFF') : '#F5F3EE'}
          />
        </TouchableOpacity>
        {showProgress && currentProgress > 0 && (
          <View style={styles.progressOverlay}>
            <Text style={styles.progressOverlayText}>{formatRemaining(totalDuration - currentProgress)}</Text>
            <View style={styles.progressOverlayTrack}>
              <View style={[styles.progressOverlayBar, { width: `${progressPercent}%`, backgroundColor: tokens.accent }]} />
            </View>
          </View>
        )}
      </View>
      <View style={styles.posterMeta}>
        <Text style={[styles.posterTitle, { color: tokens.textPrimary }]} numberOfLines={1}>{movie.title}</Text>
        <View style={styles.posterMetaRow}>
          <Text style={[styles.posterYear, { color: tokens.textSecondary }]}>{movie.year}</Text>
          <Text style={[styles.posterRuntime, { color: tokens.textSecondary }]}>{movie.runtimeMinutes}m</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  wideCard: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 20, borderWidth: 1, gap: 14 },
  widePoster: { width: 80, aspectRatio: 2/3, borderRadius: 14, overflow: 'hidden', borderWidth: 1 },
  widePosterImage: { width: '100%', height: '100%' },
  ratingBadge: { position: 'absolute', bottom: 4, left: 4, flexDirection: 'row', alignItems: 'center', gap: 2, paddingHorizontal: 5, paddingVertical: 2, borderRadius: 5 },
  ratingText: { fontSize: 10, fontWeight: '600', fontVariant: ['tabular-nums'] },
  wideInfo: { flex: 1, minWidth: 0 },
  genreText: { fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  movieTitle: { fontSize: 15, fontWeight: '700', marginTop: 2 },
  directorText: { fontSize: 12, marginTop: 2 },
  progressContainer: { marginTop: 8 },
  progressPercent: { fontSize: 10, fontWeight: '600', fontVariant: ['tabular-nums'] },
  progressRemaining: { fontSize: 10, fontVariant: ['tabular-nums'] },
  progressTrack: { height: 4, borderRadius: 2, overflow: 'hidden', marginTop: 4 },
  progressBar: { height: '100%', borderRadius: 2 },
  watchlistBtn: { padding: 8, borderRadius: 999, borderWidth: 1 },
  posterCard: { flexShrink: 0 },
  posterFrame: { width: '100%', aspectRatio: 2/3, borderRadius: 18, borderWidth: 1, overflow: 'hidden' },
  posterImage: { width: '100%', height: '100%' },
  posterOverlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.3)' },
  topBadge: { position: 'absolute', top: 8, left: 8, flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 999, borderWidth: 1 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  badgeText: { fontSize: 11, fontWeight: '700', fontVariant: ['tabular-nums'] },
  bookmarkBtn: { position: 'absolute', top: 8, right: 8, padding: 6, borderRadius: 999, borderWidth: 1 },
  progressOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.6)', padding: 6 },
  progressOverlayText: { fontSize: 9, color: '#F5F3EE', fontVariant: ['tabular-nums'] },
  progressOverlayTrack: { height: 3, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 2, overflow: 'hidden', marginTop: 3 },
  progressOverlayBar: { height: '100%', borderRadius: 2 },
  posterMeta: { marginTop: 8, paddingHorizontal: 2 },
  posterTitle: { fontSize: 13, fontWeight: '700' },
  posterMetaRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 2 },
  posterYear: { fontSize: 11, fontVariant: ['tabular-nums'] },
  posterRuntime: { fontSize: 11, fontVariant: ['tabular-nums'] },
});
