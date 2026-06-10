import { useState, useEffect, useCallback } from 'react';
import type { ThemeName, ThemeConfig } from '@/types/theme';
import { THEMES, DEFAULT_THEME } from '@/types/theme';

const STORAGE_KEY = 'meishi-theme';

function getStoredTheme(): ThemeName {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && stored in THEMES) return stored as ThemeName;
  } catch { /* ignore */ }
  return DEFAULT_THEME;
}

function applyThemeVars(config: ThemeConfig) {
  const root = document.documentElement;
  root.style.setProperty('--theme-primary', config.primary);
  root.style.setProperty('--theme-primary-foreground', config.primaryForeground);
  root.style.setProperty('--theme-primary-light', config.primaryLight);
  root.style.setProperty('--theme-primary-muted', config.primaryMuted);
  root.style.setProperty('--theme-background', config.background);
  root.style.setProperty('--theme-background-warm', config.backgroundWarm);
  root.style.setProperty('--theme-card', config.card);
  root.style.setProperty('--theme-card-foreground', config.cardForeground);
  root.style.setProperty('--theme-foreground', config.foreground);
  root.style.setProperty('--theme-muted-foreground', config.mutedForeground);
  root.style.setProperty('--theme-accent', config.accent);
  root.style.setProperty('--theme-accent-foreground', config.accentForeground);
  root.style.setProperty('--theme-border', config.border);
  root.style.setProperty('--theme-input', config.input);
  root.style.setProperty('--theme-ring', config.ring);
  root.style.setProperty('--theme-stat-1', config.statCard1);
  root.style.setProperty('--theme-stat-2', config.statCard2);
  root.style.setProperty('--theme-stat-3', config.statCard3);
  root.style.setProperty('--theme-success', config.success);
  root.style.setProperty('--theme-warning', config.warning);
  root.style.setProperty('--theme-danger', config.danger);
  root.style.setProperty('--theme-primary-rgb', config.primaryRgb);

  // Also set as shadcn primary so components pick it up
  root.style.setProperty('--primary', config.primary);
  root.style.setProperty('--primary-foreground', config.primaryForeground);
  root.style.setProperty('--background', config.background);
  root.style.setProperty('--foreground', config.foreground);
  root.style.setProperty('--card', config.card);
  root.style.setProperty('--card-foreground', config.cardForeground);
  root.style.setProperty('--muted', config.primaryLight);
  root.style.setProperty('--muted-foreground', config.mutedForeground);
  root.style.setProperty('--accent', config.accent);
  root.style.setProperty('--accent-foreground', config.accentForeground);
  root.style.setProperty('--border', config.border);
  root.style.setProperty('--input', config.input);
  root.style.setProperty('--ring', config.ring);
  root.style.setProperty('--secondary', config.accent);
  root.style.setProperty('--secondary-foreground', config.accentForeground);
  root.style.setProperty('--destructive', config.danger);
  root.style.setProperty('--destructive-foreground', '0 0% 100%');
  root.style.setProperty('--popover', config.card);
  root.style.setProperty('--popover-foreground', config.cardForeground);

  // Set theme class for CSS selectors
  root.classList.remove('theme-gray', 'theme-green', 'theme-pink', 'theme-blue', 'theme-purple');
  root.classList.add(`theme-${config.name}`);
}

export function useTheme() {
  const [currentTheme, setCurrentTheme] = useState<ThemeName>(getStoredTheme);

  useEffect(() => {
    applyThemeVars(THEMES[currentTheme]);
  }, [currentTheme]);

  const setTheme = useCallback((name: ThemeName) => {
    setCurrentTheme(name);
    try {
      localStorage.setItem(STORAGE_KEY, name);
    } catch { /* ignore */ }
  }, []);

  const config = THEMES[currentTheme];

  return { currentTheme, setTheme, config, allThemes: THEMES };
}
