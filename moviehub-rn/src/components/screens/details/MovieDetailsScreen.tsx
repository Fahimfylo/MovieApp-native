import React from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRootNavigation, useAppRoute } from '../../../navigation/hooks';
import { useApp } from '../../../context/AppContext';
import { useTheme } from '../../../context/ThemeContext';
import { Button } from '../../common/Button';
import { MovieCard } from '../../common/MovieCard';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const MovieDetailsScreen: React.FC = () => {
  const route = useAppRoute<'movie_details'>();
  const { movieId } = route.params;
  const { getMovieById, isInWatchlist, toggleWatchlist, movies } = useApp();
  const navigation = useRootNavigation();
  const { tokens, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const movie = getMovieById(movieId);

  if (!movie) {
    return (
      <View style={[styles.container, { backgroundColor: tokens.background, alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={{ color: tokens.textSecondary }}>Movie not found</Text>
      </View>
    );
  }

  const inWatchlist = isInWatchlist(movie.id);
  const similarMovies = movies.filter((m) => m.id !== movie.id && m.genres.some((g) => movie.genres.includes(g))).slice(0, 6);

  return (
    <ScrollView style={[styles.container, { backgroundColor: tokens.background }]} showsVerticalScrollIndicator={false}>
      {/* BACKDROP */}
      <View style={styles.backdropContainer}>
        <Image source={{ uri: movie.backdropUrl }} style={styles.backdrop} />
        <View style={styles.backdropOverlay} />
        <TouchableOpacity style={[styles.backBtn, { backgroundColor: 'rgba(0,0,0,0.5)' }]} onPress={() => navigation.navigate('tabs', { screen: 'home' })}>
          <Ionicons name="arrow-back" size={20} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* POSTER + META */}
      <View style={styles.posterSection}>
        <Image source={{ uri: movie.posterUrl }} style={[styles.poster, { borderColor: tokens.border }]} />
        <View style={styles.metaSection}>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={16} color={tokens.accent} />
            <Text style={[styles.rating, { color: tokens.textPrimary }]}>{movie.rating.toFixed(1)}</Text>
            <Text style={[styles.voteCount, { color: tokens.textSecondary }]}>({movie.voteCount.toLocaleString()} votes)</Text>
          </View>
          <Text style={[styles.metaLine, { color: tokens.textSecondary }]}>{movie.year} • {movie.runtimeMinutes}m • {movie.ageRating}</Text>
          <Text style={[styles.metaLine, { color: tokens.textSecondary }]}>{movie.country} • {movie.language}</Text>
          <View style={styles.genreRow}>
            {movie.genres.map((g) => (
              <View key={g} style={[styles.genreChip, { backgroundColor: `${tokens.accent}15`, borderColor: `${tokens.accent}30` }]}>
                <Text style={[styles.genreText, { color: tokens.accent }]}>{g}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* ACTIONS */}
      <View style={styles.actionRow}>
        <Button variant="primary" size="md" onPress={() => navigation.navigate('player', { movieId: movie.id })}>
          ▶ Watch
        </Button>
        <Button variant="glass" size="md" onPress={() => toggleWatchlist(movie.id)}>
          {inWatchlist ? '✓ Saved' : '+ Watchlist'}
        </Button>
      </View>

      {/* SYNOPSIS */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: tokens.textPrimary }]}>Synopsis</Text>
        <Text style={[styles.description, { color: tokens.textSecondary }]}>{movie.description}</Text>
      </View>

      {/* CAST */}
      {movie.cast.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: tokens.textPrimary }]}>Principal Cast</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.castRow}>
            {movie.cast.map((c) => (
              <View key={c.id} style={styles.castItem}>
                <Image source={{ uri: c.avatarUrl }} style={[styles.castAvatar, { borderColor: tokens.border }]} />
                <Text style={[styles.castName, { color: tokens.textPrimary }]} numberOfLines={1}>{c.name}</Text>
                <Text style={[styles.castChar, { color: tokens.textSecondary }]} numberOfLines={1}>{c.character}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {/* CREW */}
      {movie.crew.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: tokens.textPrimary }]}>Crew</Text>
          {movie.crew.map((c) => (
            <View key={c.id} style={styles.crewItem}>
              <Text style={[styles.crewRole, { color: tokens.textSecondary }]}>{c.role}</Text>
              <Text style={[styles.crewName, { color: tokens.textPrimary }]}>{c.name}</Text>
            </View>
          ))}
        </View>
      )}

      {/* SIMILAR */}
      {similarMovies.length > 0 && (
        <View style={[styles.section, { marginBottom: 100 }]}>
          <Text style={[styles.sectionTitle, { color: tokens.textPrimary }]}>More Like This</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.similarRow}>
            {similarMovies.map((m) => (
              <MovieCard key={m.id} movie={m} variant="small" />
            ))}
          </ScrollView>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  backdropContainer: { height: 240, position: 'relative' },
  backdrop: { width: '100%', height: '100%' },
  backdropOverlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(11,14,20,0.7)' },
  backBtn: { position: 'absolute', top: 48, left: 16, padding: 8, borderRadius: 999 },
  posterSection: { flexDirection: 'row', padding: 16, gap: 14, marginTop: -40 },
  poster: { width: 100, height: 150, borderRadius: 12, borderWidth: 1 },
  metaSection: { flex: 1, justifyContent: 'flex-end' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  rating: { fontSize: 18, fontWeight: '800' },
  voteCount: { fontSize: 12 },
  metaLine: { fontSize: 12, marginTop: 2 },
  genreRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  genreChip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, borderWidth: 1 },
  genreText: { fontSize: 11, fontWeight: '600' },
  actionRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, marginBottom: 16 },
  section: { paddingHorizontal: 16, marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 8 },
  description: { fontSize: 14, lineHeight: 20 },
  castRow: { gap: 14, paddingRight: 16 },
  castItem: { alignItems: 'center', width: 80 },
  castAvatar: { width: 64, height: 64, borderRadius: 32, borderWidth: 1, marginBottom: 6 },
  castName: { fontSize: 11, fontWeight: '600', textAlign: 'center' },
  castChar: { fontSize: 10, textAlign: 'center' },
  crewItem: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  crewRole: { fontSize: 12 },
  crewName: { fontSize: 12, fontWeight: '600' },
  similarRow: { gap: 12, paddingRight: 16 },
});
