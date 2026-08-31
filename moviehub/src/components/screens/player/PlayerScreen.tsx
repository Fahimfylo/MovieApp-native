import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Settings as SettingsIcon,
  Subtitles,
  Users,
  Check,
  Sparkles,
} from 'lucide-react';
import { Movie } from '../../../types';
import { useApp } from '../../../context/AppContext';
import { useTheme } from '../../../context/ThemeContext';
import { BottomSheet } from '../../common/BottomSheet';
import { Button } from '../../common/Button';

interface PlayerScreenProps {
  movieId: string;
  fromTimeSeconds?: number;
  partyId?: string;
}

export const PlayerScreen: React.FC<PlayerScreenProps> = ({ movieId, fromTimeSeconds, partyId }) => {
  const { getMovieById, movies, goBack, updateMovieProgress, createWatchParty, showToast } = useApp();
  const { tokens, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const movie = getMovieById(movieId) || movies[0];
  const totalSeconds = movie.totalDurationSeconds || movie.runtimeMinutes * 60;

  // Playback state
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentSeconds, setCurrentSeconds] = useState(fromTimeSeconds || movie.partialProgressSeconds || 0);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.85);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [resolution, setResolution] = useState('1080p (4K Master)');
  const [audioTrack, setAudioTrack] = useState('Dolby Atmos (Original 5.1)');
  const [selectedSubtitle, setSelectedSubtitle] = useState('English [CC]');
  const [subtitleSize, setSubtitleSize] = useState(18);
  const [subtitleBgOpacity, setSubtitleBgOpacity] = useState(70);

  // UI state
  const [showControls, setShowControls] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSubtitlesOpen, setIsSubtitlesOpen] = useState(false);
  const [isLandscape, setIsLandscape] = useState(false);

  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Playback ticker simulation
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentSeconds((prev) => {
          if (prev >= totalSeconds) {
            setIsPlaying(false);
            return totalSeconds;
          }
          const next = prev + 1 * playbackSpeed;
          updateMovieProgress(movie.id, Math.floor(next));
          return next;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, playbackSpeed, totalSeconds, movie.id]);

  // Auto hide controls after 3 seconds of inactivity
  const resetControlsTimer = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (!isSettingsOpen && !isSubtitlesOpen) {
        setShowControls(false);
      }
    }, 3200);
  };

  useEffect(() => {
    resetControlsTimer();
    return () => {
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    };
  }, [isSettingsOpen, isSubtitlesOpen]);

  // Format seconds to hh:mm:ss in mono code
  const formatTimecode = (sec: number) => {
    const s = Math.floor(sec);
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetSec = parseFloat(e.target.value);
    setCurrentSeconds(targetSec);
    updateMovieProgress(movie.id, Math.floor(targetSec));
  };

  const handleSkip = (deltaSec: number) => {
    setCurrentSeconds((prev) => {
      const next = Math.max(0, Math.min(totalSeconds, prev + deltaSec));
      updateMovieProgress(movie.id, Math.floor(next));
      return next;
    });
    resetControlsTimer();
  };

  const progressPercent = Math.min(100, (currentSeconds / totalSeconds) * 100);

  return (
    <div
      onMouseMove={resetControlsTimer}
      onClick={() => setShowControls((prev) => !prev)}
      className="fixed inset-0 z-50 bg-black flex items-center justify-center select-none overflow-hidden"
    >
      {/* 1. SIMULATED CINEMA VIDEO CANVAS */}
      <div className="relative w-full h-full flex items-center justify-center">
        <img
          src={movie.backdropUrl}
          alt={movie.title}
          className="w-full h-full object-cover brightness-[0.75]"
        />

        {/* Ambient Film Grain & Scanline Overlay */}
        <div className="absolute inset-0 bg-black/25 pointer-events-none" />

        {/* Dynamic Mock Subtitles on Screen */}
        {selectedSubtitle !== 'Off' && (
          <div className="absolute bottom-24 sm:bottom-28 inset-x-0 px-6 flex justify-center text-center pointer-events-none z-20">
            <span
              style={{
                fontSize: `${subtitleSize}px`,
                backgroundColor: `rgba(0, 0, 0, ${subtitleBgOpacity / 100})`,
              }}
              className="text-[#F5F3EE] font-sans font-medium px-4 py-1.5 rounded-lg shadow-lg max-w-xl transition-all"
            >
              {movie.featuredQuote ||
                'The mediator between the head and the hands must be the heart.'}
            </span>
          </div>
        )}
      </div>

      {/* 2. OVERLAY CONTROLS (Fades in/out on tap/inactivity) */}
      <AnimatePresence>
        {showControls && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-0 z-30 flex flex-col justify-between p-4 sm:p-8 bg-gradient-to-t from-black/90 via-transparent to-black/80"
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={goBack}
                  className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-all"
                  title="Back"
                >
                  <ArrowLeft size={20} />
                </button>
                <div>
                  <h2 className="text-white font-display text-base sm:text-xl font-bold truncate max-w-xs sm:max-w-md">
                    {movie.title}
                  </h2>
                  <span className="text-xs font-mono-code text-[#E8B34D]">
                    {resolution} • {movie.year}
                  </span>
                </div>
              </div>

              {/* Top Quick Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => createWatchParty(movie.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E8B34D]/20 border border-[#E8B34D]/40 text-[#E8B34D] text-xs font-semibold hover:bg-[#E8B34D]/30 transition-all"
                  title="Start Watch Party"
                >
                  <Users size={14} />
                  <span className="hidden sm:inline">Start Watch Party</span>
                </button>
              </div>
            </div>

            {/* Center Transport Controls (↶10s / ▶ or ⏸ / ↷10s) */}
            <div className="flex items-center justify-center gap-6 sm:gap-10">
              <button
                onClick={() => handleSkip(-10)}
                className="p-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md hover:scale-110 transition-all"
                title="Rewind 10 seconds"
              >
                <RotateCcw size={22} />
              </button>

              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="p-5 sm:p-6 rounded-full bg-[#E8B34D] text-[#0B0E14] shadow-2xl hover:scale-110 transition-all"
                title={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" />}
              </button>

              <button
                onClick={() => handleSkip(10)}
                className="p-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md hover:scale-110 transition-all"
                title="Forward 10 seconds"
              >
                <RotateCw size={22} />
              </button>
            </div>

            {/* Bottom Scrubber & Control Row */}
            <div className="space-y-3">
              {/* SPROCKET SCRUBBER BAR (Signature 35mm film perforation track background) */}
              <div className="relative flex items-center group cursor-pointer">
                {/* 35mm Film Sprocket Track Background Pattern */}
                <div className="absolute inset-x-0 h-3 rounded-full bg-[#1B202D] border border-[#262B3A] overflow-hidden flex items-center justify-around px-1 opacity-80">
                  {Array.from({ length: 48 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-1.5 w-2 rounded-[1px] bg-white/10 flex-shrink-0"
                    />
                  ))}
                </div>

                {/* Filled Accent Progress Bar */}
                <div
                  style={{ width: `${progressPercent}%`, backgroundColor: '#E8B34D' }}
                  className="absolute left-0 h-3 rounded-l-full pointer-events-none opacity-90 shadow-md"
                />

                {/* Range Input Control */}
                <input
                  type="range"
                  min="0"
                  max={totalSeconds}
                  step="1"
                  value={currentSeconds}
                  onChange={handleSeek}
                  className="w-full h-5 opacity-0 cursor-pointer z-10"
                />
              </div>

              {/* Timecodes in Mono Face & Bottom Action Row */}
              <div className="flex items-center justify-between text-xs font-mono-code text-white">
                <div className="flex items-center gap-2">
                  <span className="text-[#E8B34D] font-bold">{formatTimecode(currentSeconds)}</span>
                  <span className="text-gray-400">/</span>
                  <span className="text-gray-400">{formatTimecode(totalSeconds)}</span>
                </div>

                {/* Control Row: Subtitles, Settings, Volume, Fullscreen */}
                <div className="flex items-center gap-3">
                  {/* Subtitles Button */}
                  <button
                    onClick={() => setIsSubtitlesOpen(true)}
                    className={`p-2 rounded-lg transition-colors ${
                      selectedSubtitle !== 'Off' ? 'text-[#E8B34D] bg-[#E8B34D]/20' : 'text-gray-300 hover:text-white'
                    }`}
                    title="Subtitles & Audio"
                  >
                    <Subtitles size={18} />
                  </button>

                  {/* Settings Button */}
                  <button
                    onClick={() => setIsSettingsOpen(true)}
                    className="p-2 rounded-lg text-gray-300 hover:text-white transition-colors"
                    title="Playback Settings"
                  >
                    <SettingsIcon size={18} />
                  </button>

                  {/* Mute Toggle */}
                  <button
                    onClick={() => setIsMuted(!isMuted)}
                    className="p-2 rounded-lg text-gray-300 hover:text-white transition-colors"
                    title={isMuted ? 'Unmute' : 'Mute'}
                  >
                    {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                  </button>

                  {/* Orientation / Fullscreen Toggle */}
                  <button
                    onClick={() => {
                      if (!document.fullscreenElement) {
                        document.documentElement.requestFullscreen?.().catch(() => {});
                      } else {
                        document.exitFullscreen?.().catch(() => {});
                      }
                      setIsLandscape(!isLandscape);
                    }}
                    className="p-2 rounded-lg text-gray-300 hover:text-white transition-colors"
                    title="Toggle Fullscreen"
                  >
                    {isLandscape ? <Minimize size={18} /> : <Maximize size={18} />}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. SETTINGS SHEET (Speed, Resolution, Audio Track) */}
      <BottomSheet
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        title="Playback Preferences"
      >
        <div className="space-y-6">
          {/* Playback Speed Chip Row */}
          <div>
            <label style={{ color: tokens.textSecondary }} className="block text-xs font-semibold uppercase tracking-wider mb-2">
              Playback Speed
            </label>
            <div className="flex gap-2">
              {[0.5, 0.75, 1.0, 1.25, 1.5, 2.0].map((speed) => {
                const isSelected = playbackSpeed === speed;
                return (
                  <button
                    key={speed}
                    onClick={() => setPlaybackSpeed(speed)}
                    style={{
                      backgroundColor: isSelected ? tokens.accent : tokens.surface,
                      borderColor: isSelected ? tokens.accent : tokens.border,
                      color: isSelected ? (isDark ? '#0B0E14' : '#FFFFFF') : tokens.textPrimary,
                    }}
                    className="flex-1 py-2 rounded-xl border text-xs font-mono-code font-bold transition-all text-center"
                  >
                    {speed}x
                  </button>
                );
              })}
            </div>
          </div>

          {/* Master Resolution Options */}
          <div>
            <label style={{ color: tokens.textSecondary }} className="block text-xs font-semibold uppercase tracking-wider mb-2">
              Stream Quality
            </label>
            <div className="space-y-2">
              {['Auto (Bitrate Adaptive)', '1080p (4K Master)', '720p HD', '480p SD', '360p Data Saver'].map((res) => {
                const isSelected = resolution.includes(res.split(' ')[0]);
                return (
                  <button
                    key={res}
                    onClick={() => {
                      setResolution(res);
                      showToast(`Resolution switched to ${res}`, 'default');
                    }}
                    style={{
                      backgroundColor: isSelected ? tokens.surfaceElevated : tokens.surface,
                      borderColor: isSelected ? tokens.accent : tokens.border,
                      color: tokens.textPrimary,
                    }}
                    className="w-full p-3 rounded-xl border flex items-center justify-between text-xs font-medium"
                  >
                    <span>{res}</span>
                    {isSelected && <Check size={14} style={{ color: tokens.accent }} />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Audio Track Selector */}
          <div>
            <label style={{ color: tokens.textSecondary }} className="block text-xs font-semibold uppercase tracking-wider mb-2">
              Audio Format
            </label>
            <div className="space-y-2">
              {['Dolby Atmos (Original 5.1 Master)', 'Stereo PCM (Restored)', 'Director Commentary Track'].map((track) => {
                const isSelected = audioTrack === track;
                return (
                  <button
                    key={track}
                    onClick={() => {
                      setAudioTrack(track);
                      showToast(`Audio track set to ${track}`, 'default');
                    }}
                    style={{
                      backgroundColor: isSelected ? tokens.surfaceElevated : tokens.surface,
                      borderColor: isSelected ? tokens.accent : tokens.border,
                      color: tokens.textPrimary,
                    }}
                    className="w-full p-3 rounded-xl border flex items-center justify-between text-xs font-medium"
                  >
                    <span>{track}</span>
                    {isSelected && <Check size={14} style={{ color: tokens.accent }} />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </BottomSheet>

      {/* 4. SUBTITLES SHEET (Languages + Appearance Sliders) */}
      <BottomSheet
        isOpen={isSubtitlesOpen}
        onClose={() => setIsSubtitlesOpen(false)}
        title="Subtitles & Closed Captions"
      >
        <div className="space-y-6">
          {/* Subtitle Languages */}
          <div>
            <label style={{ color: tokens.textSecondary }} className="block text-xs font-semibold uppercase tracking-wider mb-2">
              Language Track
            </label>
            <div className="space-y-2">
              {['Off', 'English [CC]', 'বাংলা (Bengali)', 'Español (Spanish)', 'Deutsch (German)', 'Français (French)'].map((sub) => {
                const isSelected = selectedSubtitle === sub;
                return (
                  <button
                    key={sub}
                    onClick={() => {
                      setSelectedSubtitle(sub);
                      showToast(`Subtitles: ${sub}`, 'default');
                    }}
                    style={{
                      backgroundColor: isSelected ? tokens.surfaceElevated : tokens.surface,
                      borderColor: isSelected ? tokens.accent : tokens.border,
                      color: tokens.textPrimary,
                    }}
                    className="w-full p-3 rounded-xl border flex items-center justify-between text-xs font-medium"
                  >
                    <span>{sub}</span>
                    {isSelected && <Check size={14} style={{ color: tokens.accent }} />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Subtitle Typography Size */}
          <div>
            <div className="flex justify-between items-center text-xs mb-1.5">
              <span style={{ color: tokens.textSecondary }}>Font Size</span>
              <span style={{ color: tokens.accent }} className="font-mono-code font-bold">
                {subtitleSize}px
              </span>
            </div>
            <input
              type="range"
              min="14"
              max="28"
              value={subtitleSize}
              onChange={(e) => setSubtitleSize(parseInt(e.target.value))}
              className="w-full accent-[#E8B34D]"
            />
          </div>

          {/* Background Opacity */}
          <div>
            <div className="flex justify-between items-center text-xs mb-1.5">
              <span style={{ color: tokens.textSecondary }}>Background Shading</span>
              <span style={{ color: tokens.accent }} className="font-mono-code font-bold">
                {subtitleBgOpacity}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="10"
              value={subtitleBgOpacity}
              onChange={(e) => setSubtitleBgOpacity(parseInt(e.target.value))}
              className="w-full accent-[#E8B34D]"
            />
          </div>
        </div>
      </BottomSheet>
    </div>
  );
};
