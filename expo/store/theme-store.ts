import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '@/constants/colors';
import { SHADOWS } from '@/constants/theme';

type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeState {
  mode: ThemeMode;
  isSystemDark: boolean;
  colors: typeof colors.light;
  shadows: typeof SHADOWS.light;
  setMode: (mode: ThemeMode) => void;
  setIsSystemDark: (isDark: boolean) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      mode: 'system',
      isSystemDark: false,
      colors: colors.light,
      shadows: SHADOWS.light,
      
      setMode: (mode) => {
        set({ mode });
        
        // Update colors based on mode
        if (mode === 'light') {
          set({ colors: colors.light, shadows: SHADOWS.light });
        } else if (mode === 'dark') {
          set({ colors: colors.dark, shadows: SHADOWS.dark });
        } else if (mode === 'system') {
          const isDark = get().isSystemDark;
          set({ 
            colors: isDark ? colors.dark : colors.light,
            shadows: isDark ? SHADOWS.dark : SHADOWS.light
          });
        }
      },
      
      setIsSystemDark: (isDark) => {
        set({ isSystemDark: isDark });
        
        // If in system mode, update colors
        if (get().mode === 'system') {
          set({ 
            colors: isDark ? colors.dark : colors.light,
            shadows: isDark ? SHADOWS.dark : SHADOWS.light
          });
        }
      }
    }),
    {
      name: 'theme-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);