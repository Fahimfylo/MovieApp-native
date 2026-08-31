import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

interface SprocketDividerProps {
  count?: number;
}

export const SprocketDivider: React.FC<SprocketDividerProps> = ({ count = 24 }) => {
  const { tokens } = useTheme();

  return (
    <View style={styles.container}>
      <View style={[styles.line, { backgroundColor: tokens.border }]} />
      <View style={styles.sprockets}>
        {Array.from({ length: count }).map((_, i) => (
          <View
            key={i}
            style={[styles.hole, { backgroundColor: tokens.border }]}
          />
        ))}
      </View>
      <View style={[styles.line, { backgroundColor: tokens.border }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { alignItems: 'center', paddingVertical: 8 },
  line: { width: '100%', height: 1 },
  sprockets: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', paddingVertical: 4 },
  hole: { width: 4, height: 4, borderRadius: 2 },
});
