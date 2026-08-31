import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRootNavigation } from '../../../navigation/hooks';
import { useApp } from '../../../context/AppContext';
import { useTheme } from '../../../context/ThemeContext';
import { MovieCard } from '../../common/MovieCard';

export const SearchScreen: React.FC = () => {
  const { movies, recentSearches, addRecentSearch, clearRecentSearches, removeRecentSearch } = useApp();
  const navigation = useRootNavigation();
  const { tokens } = useTheme();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [debounceTimer, setDebounceTimer] = useState<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceTimer) clearTimeout(debounceTimer);
    if (!query.trim()) { setResults([]); return; }
    const timer = setTimeout(() => {
      const q = query.toLowerCase();
      const filtered = movies.filter(
        (m) => m.title.toLowerCase().includes(q) || m.director.toLowerCase().includes(q) || m.genres.some((g) => g.toLowerCase().includes(q)) || m.cast.some((c) => c.name.toLowerCase().includes(q))
      );
      setResults(filtered);
      addRecentSearch(query.trim());
    }, 280);
    setDebounceTimer(timer);
    return () => { if (debounceTimer) clearTimeout(debounceTimer); };
  }, [query]);

  const categories = [
    { label: 'Silent Era', query: 'silent' },
    { label: 'Sci-Fi Classics', query: 'sci-fi' },
    { label: 'Film Noir', query: 'noir' },
    { label: 'Horror Masters', query: 'horror' },
    { label: 'Indie Gems', query: 'indie' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: tokens.background }]}>
      <View style={[styles.searchBar, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
        <Ionicons name="search" size={18} color={tokens.textSecondary} />
        <TextInput
          style={[styles.searchInput, { color: tokens.textPrimary }]}
          value={query}
          onChangeText={setQuery}
          placeholder="Search films, directors, genres..."
          placeholderTextColor={tokens.textSecondary}
          autoCapitalize="none"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={tokens.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {query.length === 0 ? (
          <>
            {recentSearches.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={[styles.sectionTitle, { color: tokens.textPrimary }]}>Recent Searches</Text>
                  <TouchableOpacity onPress={clearRecentSearches}>
                    <Text style={[styles.clearText, { color: tokens.accent }]}>Clear All</Text>
                  </TouchableOpacity>
                </View>
                {recentSearches.map((search) => (
                  <View key={search} style={[styles.recentItem, { borderColor: tokens.border }]}>
                    <Ionicons name="time-outline" size={14} color={tokens.textSecondary} />
                    <Text style={[styles.recentText, { color: tokens.textSecondary, flex: 1 }]} onPress={() => setQuery(search)}>{search}</Text>
                    <TouchableOpacity onPress={() => removeRecentSearch(search)}>
                      <Ionicons name="close" size={14} color={tokens.textSecondary} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: tokens.textPrimary, marginBottom: 12 }]}>Discover Categories</Text>
              <View style={styles.categoryGrid}>
                {categories.map((cat) => (
                  <TouchableOpacity
                    key={cat.label}
                    onPress={() => setQuery(cat.query)}
                    style={[styles.categoryCard, { backgroundColor: tokens.surface, borderColor: tokens.border }]}
                  >
                    <Text style={[styles.categoryLabel, { color: tokens.textPrimary }]}>{cat.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </>
        ) : (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: tokens.textPrimary }]}>{results.length} results</Text>
            <View style={styles.resultsList}>
              {results.map((movie) => (
                <MovieCard key={movie.id} movie={movie} variant="wide" onPress={() => navigation.navigate('movie_details', { movieId: movie.id })} />
              ))}
            </View>
            {results.length === 0 && (
              <Text style={[styles.emptyText, { color: tokens.textSecondary }]}>No films found for "{query}"</Text>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchBar: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 16, marginTop: 12, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 14, borderWidth: 1 },
  searchInput: { flex: 1, fontSize: 14 },
  content: { paddingHorizontal: 16, paddingBottom: 100 },
  section: { marginTop: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '700' },
  clearText: { fontSize: 12, fontWeight: '600' },
  recentItem: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: 1 },
  recentText: { fontSize: 13 },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  categoryCard: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, borderWidth: 1 },
  categoryLabel: { fontSize: 13, fontWeight: '600' },
  resultsList: { gap: 10 },
  emptyText: { fontSize: 14, textAlign: 'center', marginTop: 40 },
});