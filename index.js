import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../services/api';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setTokens: (token, refreshToken) => set({ token, refreshToken }),

      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const { data } = await api.post('/auth/login', { email, password });
          set({
            user: data.user,
            token: data.accessToken,
            refreshToken: data.refreshToken,
            isAuthenticated: true,
            isLoading: false,
          });
          return { success: true };
        } catch (err) {
          const error = err.response?.data?.error || 'Login failed';
          set({ error, isLoading: false });
          return { success: false, error };
        }
      },

      register: async (name, email, password) => {
        set({ isLoading: true, error: null });
        try {
          const { data } = await api.post('/auth/register', { name, email, password });
          set({
            user: data.user,
            token: data.accessToken,
            refreshToken: data.refreshToken,
            isAuthenticated: true,
            isLoading: false,
          });
          return { success: true };
        } catch (err) {
          const error = err.response?.data?.error || 'Registration failed';
          set({ error, isLoading: false });
          return { success: false, error };
        }
      },

      logout: () => {
        set({ user: null, token: null, refreshToken: null, isAuthenticated: false });
      },

      updateUser: (updates) => set(state => ({ user: { ...state.user, ...updates } })),

      fetchMe: async () => {
        try {
          const { data } = await api.get('/auth/me');
          set({ user: data.user, isAuthenticated: true });
        } catch {
          set({ user: null, isAuthenticated: false });
        }
      },
    }),
    {
      name: 'soulspace-auth',
      partialize: (state) => ({ token: state.token, refreshToken: state.refreshToken, user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);

// ─── Theme Store ──────────────────────────────────────────────────────────────
export const useThemeStore = create(
  persist(
    (set) => ({
      theme: 'ocean', // ocean | forest | zen | sunrise
      setTheme: (theme) => set({ theme }),
    }),
    { name: 'soulspace-theme' }
  )
);

// ─── Mood Store ───────────────────────────────────────────────────────────────
export const useMoodStore = create((set) => ({
  todayMood: null,
  moods: [],
  trends: [],
  calendar: {},
  isLoading: false,

  setTodayMood: (mood) => set({ todayMood: mood }),
  setMoods: (moods) => set({ moods }),
  setTrends: (trends) => set({ trends }),
  setCalendar: (calendar) => set({ calendar }),
  setLoading: (isLoading) => set({ isLoading }),

  fetchTodayMood: async () => {
    try {
      const { data } = await api.get('/mood/today');
      set({ todayMood: data.mood });
    } catch { /* silent */ }
  },

  fetchTrends: async (days = 7) => {
    set({ isLoading: true });
    try {
      const { data } = await api.get(`/mood/trends?days=${days}`);
      set({ trends: data.trends, isLoading: false });
    } catch { set({ isLoading: false }); }
  },
}));

// ─── UI Store ─────────────────────────────────────────────────────────────────
export const useUIStore = create((set) => ({
  sidebarOpen: true,
  emergencyMode: false,
  ambientSound: null,
  ambientVolume: 0.5,

  toggleSidebar: () => set(state => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setEmergencyMode: (mode) => set({ emergencyMode: mode }),
  setAmbientSound: (sound) => set({ ambientSound: sound }),
  setAmbientVolume: (vol) => set({ ambientVolume: vol }),
}));
