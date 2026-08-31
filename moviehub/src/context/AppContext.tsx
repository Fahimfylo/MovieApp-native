import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import {
  User,
  Movie,
  WatchParty,
  PastPartyRecord,
  NotificationItem,
  CustomCollection,
  ActiveTab,
  ScreenRoute,
  Toast,
  FilterState,
  PartyChatMessage,
} from '../types';
import { MOCK_USER, MOCK_MOVIES, MOCK_WATCH_PARTIES, MOCK_PAST_PARTIES, MOCK_NOTIFICATIONS, MOCK_CUSTOM_COLLECTIONS } from '../data/mockData';
import { loginApi, registerApi, verifyEmailApi, logoutApi, getMeApi } from '../api/auth';
import { getMoviesApi, getMovieByIdApi, searchApi, getGenresApi } from '../api/movies';
import { getWatchlistApi, addToWatchlistApi, removeFromWatchlistApi } from '../api/watchlist';
import { updateProgressApi, getHistoryApi } from '../api/history';
import { getNotificationsApi, markNotificationReadApi, markAllNotificationsReadApi } from '../api/notifications';
import { createPartyApi, getPartyApi, joinPartyApi, endPartyApi, getPartyHistoryApi } from '../api/parties';
import { mapApiMovie, mapApiUser, mapApiNotification, mapApiParty } from '../api/mappers';
import { connectSocket, disconnectSocket, joinRoom, leaveRoom, emitChatMessage, emitPlay, emitPause, emitSeek } from '../api/socket';

interface AppContextType {
  isAuthenticated: boolean;
  currentUser: User | null;
  login: (email: string, pass: string) => boolean | Promise<boolean>;
  register: (name: string, email: string, pass: string) => void | Promise<void>;
  logout: () => void;
  verifyEmailCode: (code: string) => boolean | Promise<boolean>;
  currentRoute: ScreenRoute;
  routeHistory: ScreenRoute[];
  navigate: (route: ScreenRoute) => void;
  goBack: () => void;
  setActiveTab: (tab: ActiveTab) => void;
  movies: Movie[];
  getMovieById: (id: string) => Movie | undefined;
  watchlistIds: string[];
  favoriteIds: string[];
  watchLaterIds: string[];
  customCollections: CustomCollection[];
  toggleWatchlist: (movieId: string) => void;
  toggleFavorite: (movieId: string) => void;
  toggleWatchLater: (movieId: string) => void;
  isInWatchlist: (movieId: string) => boolean;
  isInFavorites: (movieId: string) => boolean;
  isInWatchLater: (movieId: string) => boolean;
  createCustomCollection: (name: string, description?: string) => void;
  addMovieToCollection: (collectionId: string, movieId: string) => void;
  removeMovieFromCollection: (collectionId: string, movieId: string) => void;
  movieProgress: Record<string, number>;
  updateMovieProgress: (movieId: string, seconds: number) => void;
  activeParties: WatchParty[];
  pastParties: PastPartyRecord[];
  currentParty: WatchParty | null;
  createWatchParty: (movieId: string, customTitle?: string) => WatchParty | Promise<WatchParty>;
  joinWatchParty: (partyIdOrCode: string) => boolean | Promise<boolean>;
  leaveWatchParty: () => void;
  sendPartyChatMessage: (text: string) => void;
  togglePartyPlayback: () => void;
  seekPartyPlayback: (seconds: number) => void;
  simulatePeerJoin: () => void;
  simulatePeerReconnectToggle: () => void;
  notifications: NotificationItem[];
  unreadNotificationCount: number;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  recentSearches: string[];
  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
  removeRecentSearch: (query: string) => void;
  filterState: FilterState;
  setFilterState: React.Dispatch<React.SetStateAction<FilterState>>;
  resetFilters: () => void;
  toasts: Toast[];
  showToast: (message: string, type?: 'default' | 'success' | 'warning' | 'danger') => void;
  removeToast: (id: string) => void;
  isLoading: boolean;
}

const DEFAULT_FILTERS: FilterState = {
  genres: ['All'],
  yearRange: [1900, 2026],
  minRating: 0,
  maxRuntimeMinutes: 240,
  language: 'All',
  country: 'All',
  sortBy: 'popular',
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [currentRoute, setCurrentRoute] = useState<ScreenRoute>({ name: 'auth_welcome' });
  const [routeHistory, setRouteHistory] = useState<ScreenRoute[]>([]);
  const [movies, setMovies] = useState<Movie[]>(MOCK_MOVIES);
  const [watchlistIds, setWatchlistIds] = useState<string[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [watchLaterIds, setWatchLaterIds] = useState<string[]>([]);
  const [customCollections, setCustomCollections] = useState<CustomCollection[]>(MOCK_CUSTOM_COLLECTIONS);
  const [movieProgress, setMovieProgress] = useState<Record<string, number>>({});
  const [activeParties, setActiveParties] = useState<WatchParty[]>([]);
  const [pastParties, setPastParties] = useState<PastPartyRecord[]>(MOCK_PAST_PARTIES);
  const [currentParty, setCurrentParty] = useState<WatchParty | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>(MOCK_NOTIFICATIONS);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [filterState, setFilterState] = useState<FilterState>(DEFAULT_FILTERS);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, type: 'default' | 'success' | 'warning' | 'danger' = 'default') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type, duration: 3000 }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3200);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const navigate = useCallback((route: ScreenRoute) => {
    setRouteHistory((prev) => [...prev, currentRoute]);
    setCurrentRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentRoute]);

  const goBack = useCallback(() => {
    setRouteHistory((h) => {
      if (h.length > 0) {
        const prev = h[h.length - 1];
        setCurrentRoute(prev);
        return h.slice(0, h.length - 1);
      }
      setCurrentRoute({ name: 'tabs', activeTab: 'home' });
      return [];
    });
  }, []);

  const setActiveTab = useCallback((tab: ActiveTab) => {
    setCurrentRoute({ name: 'tabs', activeTab: tab });
  }, []);

  const getMovieById = useCallback((id: string) => {
    return movies.find((m) => m.id === id);
  }, [movies]);

  const isInWatchlist = useCallback((id: string) => watchlistIds.includes(id), [watchlistIds]);
  const isInFavorites = useCallback((id: string) => favoriteIds.includes(id), [favoriteIds]);
  const isInWatchLater = useCallback((id: string) => watchLaterIds.includes(id), [watchLaterIds]);

  // Session restore on mount
  useEffect(() => {
    const init = async () => {
      const token = localStorage.getItem('mh_access_token');
      if (!token) {
        setIsLoading(false);
        return;
      }
      try {
        const userData = await getMeApi();
        setCurrentUser(mapApiUser(userData));
        setIsAuthenticated(true);
        setCurrentRoute({ name: 'tabs', activeTab: 'home' });

        connectSocket();
        loadAppData();
      } catch {
        localStorage.removeItem('mh_access_token');
        localStorage.removeItem('mh_refresh_token');
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, []);

  const loadAppData = async () => {
    try {
      const [moviesRes, historyRes, watchlistRes, notifRes, partiesRes] = await Promise.allSettled([
        getMoviesApi({ limit: 20 }),
        getHistoryApi(),
        getWatchlistApi('all'),
        getNotificationsApi(),
        getPartyHistoryApi(),
      ]);

      if (moviesRes.status === 'fulfilled' && moviesRes.value?.data) {
        setMovies(moviesRes.value.data.map(mapApiMovie));
      }

      if (historyRes.status === 'fulfilled' && historyRes.value?.data) {
        const progress: Record<string, number> = {};
        historyRes.value.data.forEach((item: any) => {
          const movieId = typeof item.movieId === 'object' ? item.movieId._id : item.movieId;
          if (item.position > 0) progress[movieId] = item.position;
        });
        setMovieProgress(progress);
      }

      if (watchlistRes.status === 'fulfilled' && watchlistRes.value?.data) {
        const wIds: string[] = [];
        const fIds: string[] = [];
        const wlIds: string[] = [];
        watchlistRes.value.data.forEach((item: any) => {
          const movieId = typeof item.movieId === 'object' ? item.movieId._id : item.movieId;
          if (item.listName === 'default') wIds.push(movieId);
          else if (item.listName === 'favorites') fIds.push(movieId);
          else if (item.listName === 'watch_later') wlIds.push(movieId);
          else wIds.push(movieId);
        });
        setWatchlistIds(wIds);
        setFavoriteIds(fIds);
        setWatchLaterIds(wlIds);
      }

      if (notifRes.status === 'fulfilled' && notifRes.value?.data) {
        setNotifications(notifRes.value.data.map(mapApiNotification));
      }
    } catch (err) {
      console.error('Failed to load app data:', err);
    }
  };

  // Auth functions
  const login = async (email: string, pass: string): Promise<boolean> => {
    if (!email || !pass) {
      showToast('Please enter both email and password', 'warning');
      return false;
    }
    try {
      const result = await loginApi(email, pass);
      localStorage.setItem('mh_access_token', result.accessToken);
      localStorage.setItem('mh_refresh_token', result.refreshToken);
      setCurrentUser({
        id: result.user.id,
        name: result.user.name,
        email: result.user.email,
        avatarUrl: result.user.avatar || '',
        stats: { moviesWatched: 0, watchlistCount: 0, partiesHosted: 0, hoursWatched: 0 },
      });
      setIsAuthenticated(true);
      connectSocket();
      loadAppData();
      showToast('Signed in successfully', 'success');
      navigate({ name: 'tabs', activeTab: 'home' });
      return true;
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Login failed';
      showToast(msg, 'danger');
      return false;
    }
  };

  const register = async (name: string, email: string, pass: string) => {
    if (!name || !email || !pass) {
      showToast('Please fill out all registration fields', 'warning');
      return;
    }
    try {
      await registerApi(name, email, pass);
      navigate({ name: 'auth_verify', email });
      showToast('Verification code sent to your email', 'default');
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Registration failed';
      showToast(msg, 'danger');
    }
  };

  const verifyEmailCode = async (code: string): Promise<boolean> => {
    try {
      const currentEmail = currentRoute.name === 'auth_verify' ? (currentRoute as any).email : '';
      await verifyEmailApi(currentEmail, code);
      showToast('Account verified! Please sign in.', 'success');
      navigate({ name: 'auth_login' });
      return true;
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Invalid code';
      showToast(msg, 'danger');
      return false;
    }
  };

  const logout = useCallback(() => {
    logoutApi();
    disconnectSocket();
    localStorage.removeItem('mh_access_token');
    localStorage.removeItem('mh_refresh_token');
    setIsAuthenticated(false);
    setCurrentUser(null);
    setWatchlistIds([]);
    setFavoriteIds([]);
    setWatchLaterIds([]);
    setMovieProgress({});
    setActiveParties([]);
    setCurrentParty(null);
    navigate({ name: 'auth_welcome' });
    showToast('Signed out of MovieHub', 'default');
  }, [navigate, showToast]);

  // Watchlist
  const toggleWatchlist = useCallback(async (movieId: string) => {
    const wasIn = watchlistIds.includes(movieId);
    setWatchlistIds((prev) => wasIn ? prev.filter((id) => id !== movieId) : [...prev, movieId]);
    try {
      if (wasIn) {
        await removeFromWatchlistApi(movieId);
        showToast('Removed from Watchlist', 'default');
      } else {
        await addToWatchlistApi(movieId, 'default');
        showToast('Added to Watchlist', 'success');
      }
    } catch {
      setWatchlistIds((prev) => wasIn ? [...prev, movieId] : prev.filter((id) => id !== movieId));
      showToast('Failed to update watchlist', 'danger');
    }
  }, [watchlistIds, showToast]);

  const toggleFavorite = useCallback(async (movieId: string) => {
    const wasIn = favoriteIds.includes(movieId);
    setFavoriteIds((prev) => wasIn ? prev.filter((id) => id !== movieId) : [...prev, movieId]);
    try {
      if (wasIn) {
        await removeFromWatchlistApi(movieId);
        showToast('Removed from Favorites', 'default');
      } else {
        await addToWatchlistApi(movieId, 'favorites');
        showToast('Saved to Favorites', 'success');
      }
    } catch {
      setFavoriteIds((prev) => wasIn ? [...prev, movieId] : prev.filter((id) => id !== movieId));
    }
  }, [favoriteIds, showToast]);

  const toggleWatchLater = useCallback(async (movieId: string) => {
    const wasIn = watchLaterIds.includes(movieId);
    setWatchLaterIds((prev) => wasIn ? prev.filter((id) => id !== movieId) : [...prev, movieId]);
    try {
      if (wasIn) {
        await removeFromWatchlistApi(movieId);
        showToast('Removed from Watch Later', 'default');
      } else {
        await addToWatchlistApi(movieId, 'watch_later');
        showToast('Saved for Watch Later', 'success');
      }
    } catch {
      setWatchLaterIds((prev) => wasIn ? [...prev, movieId] : prev.filter((id) => id !== movieId));
    }
  }, [watchLaterIds, showToast]);

  // Custom collections (local only)
  const createCustomCollection = useCallback((name: string, description?: string) => {
    if (!name.trim()) return;
    const newCol: CustomCollection = {
      id: `col-${Date.now()}`,
      name: name.trim(),
      description,
      movieIds: [],
    };
    setCustomCollections((prev) => [...prev, newCol]);
    showToast(`Created collection "${name}"`, 'success');
  }, [showToast]);

  const addMovieToCollection = useCallback((collectionId: string, movieId: string) => {
    setCustomCollections((prev) => prev.map((col) =>
      col.id === collectionId && !col.movieIds.includes(movieId)
        ? { ...col, movieIds: [...col.movieIds, movieId] }
        : col
    ));
    showToast('Added to custom collection', 'success');
  }, [showToast]);

  const removeMovieFromCollection = useCallback((collectionId: string, movieId: string) => {
    setCustomCollections((prev) => prev.map((col) =>
      col.id === collectionId ? { ...col, movieIds: col.movieIds.filter((id) => id !== movieId) } : col
    ));
    showToast('Removed from collection', 'default');
  }, [showToast]);

  // Progress
  const updateMovieProgress = useCallback(async (movieId: string, seconds: number) => {
    setMovieProgress((prev) => ({ ...prev, [movieId]: seconds }));
    try {
      const movie = movies.find((m) => m.id === movieId);
      const duration = movie?.runtimeMinutes ? movie.runtimeMinutes * 60 : 7200;
      await updateProgressApi(movieId, seconds, duration);
    } catch {
      // Silent fail for progress updates
    }
  }, [movies]);

  // Watch Parties
  const createWatchParty = useCallback(async (movieId: string, customTitle?: string): Promise<WatchParty> => {
    const movie = getMovieById(movieId) || movies[0];
    const generatedCode = 'M' + Math.random().toString(36).substring(2, 8).toUpperCase();

    const localParty: WatchParty = {
      id: `party-${Date.now()}`,
      roomCode: generatedCode,
      title: customTitle || `${movie.title} Screening`,
      movieId: movie.id,
      movie,
      hostId: currentUser?.id || '',
      hostName: currentUser?.name || 'You',
      isLive: true,
      currentPlaybackSeconds: movieProgress[movie.id] || 0,
      isPlaying: true,
      syncState: 'synced',
      createdAt: 'Just now',
      members: [
        {
          id: currentUser?.id || '',
          name: currentUser?.name || 'You',
          avatarUrl: currentUser?.avatarUrl || '',
          isHost: true,
          status: 'connected',
          isCurrentUser: true,
        },
      ],
      messages: [
        {
          id: `msg-${Date.now()}`,
          userId: 'system',
          userName: 'System',
          userAvatar: '',
          text: `Watch party created with room code ${generatedCode}. Share with friends!`,
          timestamp: 'Now',
          isSystem: true,
        },
      ],
    };

    try {
      const result = await createPartyApi(movieId);
      const socket = connectSocket();
      socket.emit('room:create', { roomCode: result.roomCode, movieId });
      localParty.roomCode = result.roomCode;
      localParty.id = result._id;
    } catch {
      // Use local party state if API fails
    }

    setActiveParties((prev) => [localParty, ...prev]);
    setCurrentParty(localParty);
    showToast(`Party room ${generatedCode} created`, 'success');
    navigate({ name: 'watch_party_room', roomId: localParty.id });
    return localParty;
  }, [currentUser, getMovieById, movies, movieProgress, navigate, showToast]);

  const joinWatchParty = useCallback(async (partyIdOrCode: string): Promise<boolean> => {
    const cleanCode = partyIdOrCode.trim().toUpperCase();
    const found = activeParties.find(
      (p) => p.id === partyIdOrCode || p.roomCode.toUpperCase() === cleanCode
    );

    if (found) {
      const isAlreadyIn = found.members.some((m) => m.id === currentUser?.id);
      let updatedParty = found;
      if (!isAlreadyIn && currentUser) {
        const newMember = {
          id: currentUser.id,
          name: currentUser.name,
          avatarUrl: currentUser.avatarUrl,
          isHost: false,
          status: 'connected' as const,
          isCurrentUser: true,
        };
        updatedParty = {
          ...found,
          members: [...found.members, newMember],
          messages: [
            ...found.messages,
            { id: `msg-${Date.now()}`, userId: 'system', userName: 'System', userAvatar: '', text: `${currentUser.name} joined the room`, timestamp: 'Now', isSystem: true },
          ],
        };
        setActiveParties((prev) => prev.map((p) => (p.id === found.id ? updatedParty : p)));
      }
      setCurrentParty(updatedParty);
      joinRoom(updatedParty.roomCode);
      showToast(`Connected to room ${found.roomCode}`, 'success');
      navigate({ name: 'watch_party_room', roomId: found.id });
      return true;
    }

    try {
      const result = await joinPartyApi(cleanCode);
      if (result) {
        showToast(`Connected to room ${cleanCode}`, 'success');
        navigate({ name: 'watch_party_room', roomId: result._id });
        return true;
      }
    } catch {
      // Fall through
    }

    showToast('Room code not found', 'danger');
    return false;
  }, [activeParties, currentUser, navigate, showToast]);

  const leaveWatchParty = useCallback(() => {
    if (currentParty) {
      leaveRoom(currentParty.roomCode);
      showToast(`Left watch party "${currentParty.title}"`, 'default');
      setCurrentParty(null);
    }
    navigate({ name: 'tabs', activeTab: 'parties' });
  }, [currentParty, navigate, showToast]);

  const sendPartyChatMessage = useCallback((text: string) => {
    if (!currentParty || !text.trim()) return;
    const newMessage: PartyChatMessage = {
      id: `msg-${Date.now()}`,
      userId: currentUser?.id || '',
      userName: currentUser?.name || 'You',
      userAvatar: currentUser?.avatarUrl || '',
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isHost: currentParty.hostId === (currentUser?.id || ''),
    };
    emitChatMessage(currentParty.roomCode, text);
    const updated = { ...currentParty, messages: [...currentParty.messages, newMessage] };
    setCurrentParty(updated);
    setActiveParties((prev) => prev.map((p) => (p.id === currentParty.id ? updated : p)));
  }, [currentParty, currentUser]);

  const togglePartyPlayback = useCallback(() => {
    if (!currentParty) return;
    const nextPlaying = !currentParty.isPlaying;
    if (nextPlaying) {
      emitPlay(currentParty.roomCode, currentParty.currentPlaybackSeconds);
    } else {
      emitPause(currentParty.roomCode, currentParty.currentPlaybackSeconds);
    }
    const updated = { ...currentParty, isPlaying: nextPlaying, syncState: 'syncing' as const };
    setCurrentParty(updated);
    setTimeout(() => setCurrentParty((cp) => cp ? { ...cp, syncState: 'synced' } : null), 450);
    setActiveParties((prev) => prev.map((p) => (p.id === currentParty.id ? updated : p)));
  }, [currentParty]);

  const seekPartyPlayback = useCallback((seconds: number) => {
    if (!currentParty) return;
    emitSeek(currentParty.roomCode, seconds);
    const updated = { ...currentParty, currentPlaybackSeconds: seconds, syncState: 'syncing' as const };
    setCurrentParty(updated);
    setTimeout(() => setCurrentParty((cp) => cp ? { ...cp, syncState: 'synced' } : null), 600);
    setActiveParties((prev) => prev.map((p) => (p.id === currentParty.id ? updated : p)));
  }, [currentParty]);

  const simulatePeerJoin = useCallback(() => {
    if (!currentParty) return;
    const mockNames = ['Helena Shaw', 'Koji Sato', 'Leila Frost', 'Dorian Gray'];
    const randomName = mockNames[Math.floor(Math.random() * mockNames.length)];
    const newMember = { id: `peer-${Date.now()}`, name: randomName, avatarUrl: '', isHost: false, status: 'connected' as const };
    const updated: WatchParty = {
      ...currentParty,
      members: [...currentParty.members, newMember],
      messages: [...currentParty.messages, { id: `msg-${Date.now()}`, userId: 'system', userName: 'System', userAvatar: '', text: `${randomName} entered the room`, timestamp: 'Just now', isSystem: true }],
    };
    setCurrentParty(updated);
    setActiveParties((prev) => prev.map((p) => (p.id === currentParty.id ? updated : p)));
    showToast(`${randomName} joined the party`, 'default');
  }, [currentParty, showToast]);

  const simulatePeerReconnectToggle = useCallback(() => {
    if (!currentParty || currentParty.members.length <= 1) return;
    const updatedMembers = currentParty.members.map((m, idx) => {
      if (idx === 1 && !m.isHost) return { ...m, status: m.status === 'connected' ? ('reconnecting' as const) : ('connected' as const) };
      return m;
    });
    const updated = { ...currentParty, members: updatedMembers, syncState: 'syncing' as const };
    setCurrentParty(updated);
    setTimeout(() => setCurrentParty((cp) => cp ? { ...cp, syncState: 'synced' } : null), 800);
    showToast('Simulated peer network status change', 'warning');
  }, [currentParty, showToast]);

  // Notifications
  const markNotificationAsRead = useCallback(async (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    try { await markNotificationReadApi(id); } catch {}
  }, []);

  const markAllNotificationsAsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    try { await markAllNotificationsReadApi(); } catch {}
    showToast('All notifications marked as read', 'default');
  }, [showToast]);

  const unreadNotificationCount = notifications.filter((n) => !n.isRead).length;

  // Search
  const addRecentSearch = useCallback((query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setRecentSearches((prev) => [trimmed, ...prev.filter((q) => q.toLowerCase() !== trimmed.toLowerCase())].slice(0, 8));
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
    showToast('Recent searches cleared', 'default');
  }, [showToast]);

  const removeRecentSearch = useCallback((query: string) => {
    setRecentSearches((prev) => prev.filter((q) => q !== query));
  }, []);

  // Filters
  const resetFilters = useCallback(() => {
    setFilterState(DEFAULT_FILTERS);
    showToast('Filters reset to default', 'default');
  }, [showToast]);

  return (
    <AppContext.Provider
      value={{
        isAuthenticated, currentUser, isLoading,
        login, register, logout, verifyEmailCode,
        currentRoute, routeHistory, navigate, goBack, setActiveTab,
        movies, getMovieById,
        watchlistIds, favoriteIds, watchLaterIds, customCollections,
        toggleWatchlist, toggleFavorite, toggleWatchLater,
        isInWatchlist, isInFavorites, isInWatchLater,
        createCustomCollection, addMovieToCollection, removeMovieFromCollection,
        movieProgress, updateMovieProgress,
        activeParties, pastParties, currentParty,
        createWatchParty, joinWatchParty, leaveWatchParty,
        sendPartyChatMessage, togglePartyPlayback, seekPartyPlayback,
        simulatePeerJoin, simulatePeerReconnectToggle,
        notifications, unreadNotificationCount,
        markNotificationAsRead, markAllNotificationsAsRead,
        recentSearches, addRecentSearch, clearRecentSearches, removeRecentSearch,
        filterState, setFilterState, resetFilters,
        toasts, showToast, removeToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
