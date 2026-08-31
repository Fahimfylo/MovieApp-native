import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRootNavigation } from '../../../navigation/hooks';
import { useApp } from '../../../context/AppContext';
import { useTheme } from '../../../context/ThemeContext';
import { BentoCard } from '../../common/BentoCard';
import { MovieCard } from '../../common/MovieCard';
import { SprocketDivider } from '../../common/SprocketDivider';
import { BentoSkeleton } from '../../common/SkeletonLoader';
import { Button } from '../../common/Button';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const HomeScreen: React.FC = () => {
  const { movies, isInWatchlist, toggleWatchlist, movieProgress } = useApp();
  const navigation = useRootNavigation();
  const { tokens, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(timer);
  }, []);

  const featuredMovie = movies.find((m) => m.isFeatured) || movies[0];
  const continueWatchingMovies = movies.filter((m) => movieProgress[m.id] || m.partialProgressSeconds);
  const trendingMovies = [...movies].sort((a, b) => (a.trendingRank || 99) - (b.trendingRank || 99));
  const topRatedMovies = [...movies].sort((a, b) => b.rating - a.rating);
  const upcomingMovies = movies.filter((m) => m.isUpcoming);

  if (loading) return <BentoSkeleton />;
  if (!featuredMovie) return <View style={styles.empty}><Text style={{ color: tokens.textSecondary }}>No movies available.</Text></View>;

  const isHeroInWatchlist = isInWatchlist(featuredMovie.id);

  return (
    <ScrollView style={[styles.container, { backgroundColor: tokens.background }]} showsVerticalScrollIndicator={false}>
      {/* HERO */}
      <View style={styles.heroSection}>
        <Image source={{ uri: featuredMovie.backdropUrl }} style={styles.heroImage} />
        <View style={styles.heroOverlay} />
        <View style={styles.heroContent}>
          <View style={styles.heroBadges}>
            <View style={[styles.featuredBadge, { backgroundColor: tokens.accent }]}>
              <Text style={[styles.featuredBadgeText, { color: isDark ? '#0B0E14' : '#FFF' }]}>Featured Restored Print</Text>
            </View>
            <View style={[styles.ratingBadge, { backgroundColor: isDark ? 'rgba(27,32,45,0.85)' : 'rgba(243,241,234,0.85)', borderColor: tokens.border }]}>
              <Text style={[styles.ratingBadgeText, { color: tokens.textPrimary }]}>★ {featuredMovie.rating.toFixed(1)} / 10</Text>
            </View>
            <Text style={[styles.metaText, { color: tokens.textSecondary }]}>{featuredMovie.year} • {featuredMovie.runtimeMinutes}m • {featuredMovie.ageRating}</Text>
          </View>
          <Text style={[styles.heroTitle, { color: tokens.textPrimary }]}>{featuredMovie.title}</Text>
          {featuredMovie.featuredQuote && (
            <Text style={[styles.heroQuote, { color: tokens.accent }]}>"{featuredMovie.featuredQuote}"</Text>
          )}
          <Text style={[styles.heroDesc, { color: tokens.textSecondary }]} numberOfLines={2}>{featuredMovie.description}</Text>
          <View style={styles.heroActions}>
            <Button variant="primary" size="md" onPress={() => navigation.navigate('player', { movieId: featuredMovie.id })}>
              ▶ Watch
            </Button>
            <Button variant="glass" size="md" onPress={() => toggleWatchlist(featuredMovie.id)}>
              {isHeroInWatchlist ? '✓ In Watchlist' : '+ Watchlist'}
            </Button>
            <Button variant="secondary" size="md" onPress={() => navigation.navigate('movie_details', { movieId: featuredMovie.id })}>
              More Details
            </Button>
          </View>
        </View>
      </View>

      <SprocketDivider count={28} />

      {/* CONTINUE WATCHING */}
      {continueWatchingMovies.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="time-outline" size={18} color={tokens.accent} />
            <Text style={[styles.sectionTitle, { color: tokens.textPrimary }]}>Continue Watching</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollRow}>
            {continueWatchingMovies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} variant="wide" showProgress />
            ))}
          </ScrollView>
        </View>
      )}

      {/* TRENDING */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="flame" size={18} color={tokens.accent} />
          <Text style={[styles.sectionTitle, { color: tokens.textPrimary }]}>Trending Now</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollRow}>
          {trendingMovies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} variant="medium" />
          ))}
        </ScrollView>
      </View>

      {/* CURATED RECOMMENDATIONS */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="sparkles" size={18} color={tokens.accent} />
          <Text style={[styles.sectionTitle, { color: tokens.textPrimary }]}>Curated Recommendations</Text>
        </View>
        <View style={styles.bentoGrid}>
          {movies[4] && (
            <BentoCard
              onPress={() => navigation.navigate('movie_details', { movieId: movies[4].id })}
              style={styles.bentoMedium}
            >
              <Image source={{ uri: movies[4].backdropUrl }} style={styles.bentoImage} />
              <View style={styles.bentoGradient} />
              <View style={styles.bentoContent}>
                <Text style={[styles.bentoTag, { color: tokens.accent }]}>ATMOSPHERIC SCI-FI</Text>
                <Text style={[styles.bentoTitle, { color: tokens.textPrimary }]}>{movies[4].title}</Text>
                <Text style={[styles.bentoDesc, { color: tokens.textSecondary }]} numberOfLines={1}>{movies[4].description}</Text>
              </View>
            </BentoCard>
          )}
          {movies[2] && (
            <BentoCard
              onPress={() => navigation.navigate('movie_details', { movieId: movies[2].id })}
              style={styles.bentoMedium}
            >
              <Image source={{ uri: movies[2].backdropUrl }} style={styles.bentoImage} />
              <View style={styles.bentoGradient} />
              <View style={styles.bentoContent}>
                <Text style={[styles.bentoTag, { color: tokens.accent }]}>GOLDEN AGE COMEDY</Text>
                <Text style={[styles.bentoTitle, { color: tokens.textPrimary }]}>{movies[2].title}</Text>
                <Text style={[styles.bentoDesc, { color: tokens.textSecondary }]} numberOfLines={1}>{movies[2].description}</Text>
              </View>
            </BentoCard>
          )}
          <BentoCard
            onPress={() => navigation.navigate('tabs', { screen: 'parties' })}
            elevated
            style={styles.bentoMedium}
          >
            <View style={styles.partyPromo}>
              <View style={styles.partyBadge}>
                <View style={[styles.liveDot, { backgroundColor: tokens.success }]} />
                <Text style={[styles.partyBadgeText, { color: tokens.accent }]}>2 ROOMS ACTIVE NOW</Text>
              </View>
              <Text style={[styles.partyTitle, { color: tokens.textPrimary }]}>Synchronized Screenings</Text>
              <Text style={[styles.partyDesc, { color: tokens.textSecondary }]}>Join or host late-night watch parties with synchronized playback and live chat.</Text>
              <Button variant="primary" size="sm" fullWidth>Browse Watch Rooms</Button>
            </View>
          </BentoCard>
        </View>
      </View>

      {/* TOP RATED */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="trophy" size={18} color={tokens.accent} />
          <Text style={[styles.sectionTitle, { color: tokens.textPrimary }]}>Critically Acclaimed</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollRow}>
          {topRatedMovies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} variant="small" />
          ))}
        </ScrollView>
      </View>

      {/* UPCOMING */}
      {upcomingMovies.length > 0 && (
        <View style={[styles.section, { marginBottom: 100 }]}>
          <View style={styles.sectionHeader}>
            <Ionicons name="calendar" size={18} color={tokens.accent} />
            <Text style={[styles.sectionTitle, { color: tokens.textPrimary }]}>Upcoming Master Releases</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollRow}>
            {upcomingMovies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} variant="medium" />
            ))}
          </ScrollView>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  heroSection: { height: 420, position: 'relative' },
  heroImage: { width: '100%', height: '100%' },
  heroOverlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(11,14,20,0.75)' },
  heroContent: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 24 },
  heroBadges: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 },
  featuredBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999 },
  featuredBadgeText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  ratingBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, borderWidth: 1 },
  ratingBadgeText: { fontSize: 11, fontWeight: '700', fontVariant: ['tabular-nums'] },
  metaText: { fontSize: 11, fontVariant: ['tabular-nums'] },
  heroTitle: { fontSize: 28, fontWeight: '800', marginTop: 4 },
  heroQuote: { fontSize: 14, fontStyle: 'italic', marginTop: 4 },
  heroDesc: { fontSize: 13, lineHeight: 18, marginTop: 4 },
  heroActions: { flexDirection: 'row', gap: 10, marginTop: 12, flexWrap: 'wrap' },
  section: { paddingHorizontal: 16, marginTop: 24 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: '700' },
  scrollRow: { gap: 14, paddingRight: 16 },
  bentoGrid: { gap: 12 },
  bentoMedium: { height: 200, padding: 0 },
  bentoImage: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  bentoGradient: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(11,14,20,0.6)' },
  bentoContent: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16 },
  bentoTag: { fontSize: 10, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase' },
  bentoTitle: { fontSize: 18, fontWeight: '700', marginTop: 2 },
  bentoDesc: { fontSize: 12, marginTop: 2 },
  partyPromo: { padding: 20, flex: 1, justifyContent: 'space-between' },
  partyBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: 'rgba(232,179,77,0.1)', alignSelf: 'flex-start', marginBottom: 12 },
  liveDot: { width: 8, height: 8, borderRadius: 4 },
  partyBadgeText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  partyTitle: { fontSize: 18, fontWeight: '700', marginBottom: 4 },
  partyDesc: { fontSize: 12, lineHeight: 16, marginBottom: 12 },
});
