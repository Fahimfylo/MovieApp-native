import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

const SkeletonPulse: React.FC<{ style?: any }> = ({ style }) => {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.6, duration: 800, easing: Easing.ease, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.3, duration: 800, easing: Easing.ease, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return <Animated.View style={[{ opacity }, style]} />;
};

export const BentoSkeleton: React.FC = () => {
  const { tokens } = useTheme();
  return (
    <View style={styles.container}>
      <SkeletonPulse style={[styles.hero, { backgroundColor: tokens.surface }]} />
      <View style={styles.row}>
        <SkeletonPulse style={[styles.card, { backgroundColor: tokens.surface }]} />
        <SkeletonPulse style={[styles.card, { backgroundColor: tokens.surface }]} />
      </View>
      <View style={styles.row}>
        <SkeletonPulse style={[styles.smallCard, { backgroundColor: tokens.surface }]} />
        <SkeletonPulse style={[styles.smallCard, { backgroundColor: tokens.surface }]} />
        <SkeletonPulse style={[styles.smallCard, { backgroundColor: tokens.surface }]} />
      </View>
    </View>
  );
};

export const ListSkeleton: React.FC = () => {
  const { tokens } = useTheme();
  return (
    <View style={styles.container}>
      {Array.from({ length: 5 }).map((_, i) => (
        <SkeletonPulse key={i} style={[styles.listItem, { backgroundColor: tokens.surface }]} />
      ))}
    </View>
  );
};

export const MovieDetailsSkeleton: React.FC = () => {
  const { tokens } = useTheme();
  return (
    <View style={styles.container}>
      <SkeletonPulse style={[styles.backdrop, { backgroundColor: tokens.surface }]} />
      <SkeletonPulse style={[styles.poster, { backgroundColor: tokens.surface }]} />
      <SkeletonPulse style={[styles.textLine, { backgroundColor: tokens.surface }]} />
      <SkeletonPulse style={[styles.textLineShort, { backgroundColor: tokens.surface }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16 },
  hero: { width: '100%', height: 260, borderRadius: 20, marginBottom: 20 },
  row: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  card: { flex: 1, height: 180, borderRadius: 16 },
  smallCard: { width: 130, height: 200, borderRadius: 16 },
  listItem: { height: 80, borderRadius: 12, marginBottom: 8 },
  backdrop: { width: '100%', height: 240, borderRadius: 0 },
  poster: { width: 120, height: 180, borderRadius: 12, marginTop: -60, marginLeft: 16 },
  textLine: { height: 16, borderRadius: 4, marginTop: 16, marginHorizontal: 16 },
  textLineShort: { height: 16, borderRadius: 4, marginTop: 8, width: '60%', marginHorizontal: 16 },
});
