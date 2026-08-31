import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRootNavigation, useAppRoute } from '../../../navigation/hooks';
import { useApp } from '../../../context/AppContext';
import { useTheme } from '../../../context/ThemeContext';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const PlayerScreen: React.FC = () => {
  const route = useAppRoute<'player'>();
  const { movieId, fromTimeSeconds = 0 } = route.params;
  const { getMovieById, updateMovieProgress } = useApp();
  const navigation = useRootNavigation();
  const { tokens } = useTheme();
  const movie = getMovieById(movieId);
  const [isPlaying, setIsPlaying] = useState(true);
  const [position, setPosition] = useState(fromTimeSeconds);
  const [showControls, setShowControls] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [speed, setSpeed] = useState(1);
  const totalDuration = movie ? movie.runtimeMinutes * 60 : 7200;

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setPosition((p) => {
        const next = p + speed;
        if (next >= totalDuration) {
          updateMovieProgress(movieId, totalDuration);
          return totalDuration;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying, speed, totalDuration]);

  useEffect(() => {
    const timer = setTimeout(() => setShowControls(false), 3200);
    return () => clearTimeout(timer);
  }, [showControls]);

  const formatTime = (s: number) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = Math.floor(s % 60);
    return h > 0 ? `${h}:${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}` : `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const progressPercent = (position / totalDuration) * 100;

  if (!movie) return null;

  return (
    <TouchableOpacity
      style={styles.container}
      activeOpacity={1}
      onPress={() => setShowControls(!showControls)}
    >
      {/* Simulated video background */}
      <View style={[styles.videoBg, { backgroundColor: '#000' }]}>
        <Text style={styles.playingText}>{isPlaying ? '▶ Playing' : '⏸ Paused'}</Text>
        <Text style={[styles.titleText, { color: tokens.textPrimary }]}>{movie.title}</Text>
      </View>

      {showControls && (
        <View style={styles.controlsOverlay}>
          {/* Top bar */}
          <View style={styles.topBar}>
            <TouchableOpacity onPress={() => { updateMovieProgress(movieId, position); navigation.navigate('movie_details', { movieId }); }} style={[styles.iconBtn, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
              <Ionicons name="arrow-back" size={20} color="#FFF" />
            </TouchableOpacity>
            <Text style={[styles.topTitle, { color: '#FFF' }]} numberOfLines={1}>{movie.title}</Text>
            <TouchableOpacity onPress={() => setShowSettings(!showSettings)} style={[styles.iconBtn, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
              <Ionicons name="settings-outline" size={20} color="#FFF" />
            </TouchableOpacity>
          </View>

          {/* Center play/pause */}
          <View style={styles.centerControls}>
            <TouchableOpacity onPress={() => setPosition(Math.max(0, position - 10))} style={styles.skipBtn}>
              <Ionicons name="play-back" size={28} color="#FFF" />
              <Text style={styles.skipText}>10s</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setIsPlaying(!isPlaying)} style={styles.playBtn}>
              <Ionicons name={isPlaying ? 'pause' : 'play'} size={40} color="#000" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setPosition(Math.min(totalDuration, position + 10))} style={styles.skipBtn}>
              <Ionicons name="play-forward" size={28} color="#FFF" />
              <Text style={styles.skipText}>10s</Text>
            </TouchableOpacity>
          </View>

          {/* Bottom controls */}
          <View style={styles.bottomControls}>
            <Text style={[styles.timeText, { color: '#FFF' }]}>{formatTime(position)}</Text>
            <View style={styles.progressTrack}>
              <View style={[styles.progressBar, { width: `${progressPercent}%`, backgroundColor: tokens.accent }]} />
            </View>
            <Text style={[styles.timeText, { color: '#FFF' }]}>{formatTime(totalDuration)}</Text>
          </View>

          {/* Settings panel */}
          {showSettings && (
            <View style={[styles.settingsPanel, { backgroundColor: 'rgba(0,0,0,0.85)' }]}>
              <Text style={styles.settingsTitle}>Playback Speed</Text>
              <View style={styles.speedRow}>
                {[0.5, 1, 1.5, 2].map((s) => (
                  <TouchableOpacity key={s} onPress={() => setSpeed(s)} style={[styles.speedBtn, speed === s && { backgroundColor: tokens.accent }]}>
                    <Text style={[styles.speedText, speed === s && { color: '#000' }]}>{s}x</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  videoBg: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  playingText: { color: '#666', fontSize: 14 },
  titleText: { fontSize: 20, fontWeight: '700', marginTop: 8 },
  controlsOverlay: { ...StyleSheet.absoluteFill, justifyContent: 'space-between' },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 48, paddingHorizontal: 16 },
  iconBtn: { padding: 8, borderRadius: 999 },
  topTitle: { flex: 1, fontSize: 16, fontWeight: '600' },
  centerControls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 40 },
  skipBtn: { alignItems: 'center' },
  skipText: { color: '#FFF', fontSize: 10, marginTop: 2 },
  playBtn: { width: 64, height: 64, borderRadius: 999, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center' },
  bottomControls: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingBottom: 40, paddingHorizontal: 16 },
  timeText: { fontSize: 12, fontVariant: ['tabular-nums'], fontWeight: '600' },
  progressTrack: { flex: 1, height: 4, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 2 },
  progressBar: { height: '100%', borderRadius: 2 },
  settingsPanel: { position: 'absolute', bottom: 100, left: 16, right: 16, padding: 16, borderRadius: 16 },
  settingsTitle: { color: '#FFF', fontSize: 14, fontWeight: '600', marginBottom: 10 },
  speedRow: { flexDirection: 'row', gap: 8 },
  speedBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.1)' },
  speedText: { color: '#FFF', fontSize: 14, fontWeight: '600' },
});
