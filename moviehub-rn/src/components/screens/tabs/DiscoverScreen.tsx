import React, { useState } from 'react';
import { View, Text, ScrollView, FlatList, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../../context/AppContext';
import { useTheme } from '../../../context/ThemeContext';
import { MovieCard } from '../../common/MovieCard';
import { GENRE_LIST } from '../../../data/mockData';

export const DiscoverScreen: React.FC = () => {
  const { movies, filterState, setFilterState, resetFilters } = useApp();
  const { tokens } = useTheme();
  const [selectedGenre, setSelectedGenre] = useState('All');

  const filteredMovies = movies.filter((m) => {
    if (selectedGenre !== 'All' && !m.genres.includes(selectedGenre)) return false;
    if (m.rating < filterState.minRating) return false;
    return true;
  });

  return (
    <View style={[styles.container, { backgroundColor: tokens.background }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.genreRow}>
        {GENRE_LIST.map((genre) => (
          <TouchableOpacity
            key={genre}
            onPress={() => setSelectedGenre(genre)}
            style={[styles.genreChip, {
              backgroundColor: selectedGenre === genre ? tokens.accent : tokens.surface,
              borderColor: selectedGenre === genre ? tokens.accent : tokens.border,
            }]}
          >
            <Text style={[styles.genreText, {
              color: selectedGenre === genre ? (tokens.accent === '#E8B34D' ? '#0B0E14' : '#FFF') : tokens.textSecondary,
            }]}>{genre}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.sortRow}>
        <Text style={[styles.resultCount, { color: tokens.textSecondary }]}>{filteredMovies.length} films</Text>
        <View style={styles.sortChips}>
          {(['popular', 'top_rated', 'newest'] as const).map((sort) => (
            <TouchableOpacity
              key={sort}
              onPress={() => setFilterState((prev) => ({ ...prev, sortBy: sort }))}
              style={[styles.sortChip, {
                backgroundColor: filterState.sortBy === sort ? `${tokens.accent}20` : 'transparent',
                borderColor: filterState.sortBy === sort ? tokens.accent : tokens.border,
              }]}
            >
              <Text style={[styles.sortText, { color: filterState.sortBy === sort ? tokens.accent : tokens.textSecondary }]}>
                {sort === 'popular' ? 'Popular' : sort === 'top_rated' ? 'Top Rated' : 'Newest'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={filteredMovies}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.movieRow}
        contentContainerStyle={styles.movieList}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.movieItem}>
            <MovieCard movie={item} variant="medium" />
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  genreRow: { gap: 8, paddingHorizontal: 16, paddingVertical: 12 },
  genreChip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  genreText: { fontSize: 12, fontWeight: '600' },
  sortRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, marginBottom: 8 },
  resultCount: { fontSize: 12 },
  sortChips: { flexDirection: 'row', gap: 6 },
  sortChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, borderWidth: 1 },
  sortText: { fontSize: 11, fontWeight: '600' },
  movieList: { paddingHorizontal: 16, paddingBottom: 100 },
  movieRow: { justifyContent: 'space-between', marginBottom: 12 },
  movieItem: { flex: 1, maxWidth: '48%' },
});