import React, { useState } from 'react';
import { View, Text, ScrollView, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../../context/AppContext';
import { useTheme } from '../../../context/ThemeContext';
import { MovieCard } from '../../common/MovieCard';
import { EmptyState } from '../../common/EmptyState';

type WatchlistTab = 'all' | 'favorites' | 'watch_later';

export const WatchlistScreen: React.FC = () => {
  const { movies, watchlistIds, favoriteIds, watchLaterIds, customCollections } = useApp();
  const { tokens } = useTheme();
  const [activeTab, setActiveTab] = useState<WatchlistTab>('all');

  const getMoviesForTab = () => {
    let ids: string[] = [];
    if (activeTab === 'all') ids = watchlistIds;
    else if (activeTab === 'favorites') ids = favoriteIds;
    else ids = watchLaterIds;
    return movies.filter((m) => ids.includes(m.id));
  };

  const filteredMovies = getMoviesForTab();
  const tabs = [
    { key: 'all' as const, label: 'All Saved', count: watchlistIds.length },
    { key: 'favorites' as const, label: 'Favorites', count: favoriteIds.length },
    { key: 'watch_later' as const, label: 'Watch Later', count: watchLaterIds.length },
  ];

  return (
    <View style={[styles.container, { backgroundColor: tokens.background }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabRow}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            onPress={() => setActiveTab(tab.key)}
            style={[styles.tab, {
              backgroundColor: activeTab === tab.key ? `${tokens.accent}20` : 'transparent',
              borderColor: activeTab === tab.key ? tokens.accent : tokens.border,
            }]}
          >
            <Text style={[styles.tabText, { color: activeTab === tab.key ? tokens.accent : tokens.textSecondary }]}>
              {tab.label} ({tab.count})
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {filteredMovies.length === 0 ? (
        <EmptyState
          icon="bookmark-outline"
          title="No saved films"
          description="Start building your collection by adding films from the home or discover tabs."
        />
      ) : (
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
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  tabRow: { gap: 8, paddingHorizontal: 16, paddingVertical: 12 },
  tab: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  tabText: { fontSize: 12, fontWeight: '600' },
  movieList: { paddingHorizontal: 16, paddingBottom: 100 },
  movieRow: { justifyContent: 'space-between', marginBottom: 12 },
  movieItem: { flex: 1, maxWidth: '48%' },
});