import React, { useMemo, useState, useCallback } from 'react';
import { ThemeContext } from './themeContextDef';
import type { ThemeContextValue, ThemeMode } from '../types';

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('mini-library-theme');
    return (saved as ThemeMode) || 'light';
  });

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: ThemeMode = prev === 'light' ? 'dark' : 'light';
      localStorage.setItem('mini-library-theme', next);
      return next;
    });
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, toggleTheme }),
    [theme, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>
      <div data-theme={theme} className={`app-wrapper theme-${theme}`}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
};
