import React from 'react';
import { MockThemeProvider } from './MockThemeProvider';
import { useThemeProvider } from './ThemeContext';

// Re-export the useThemeProvider from ThemeContext
// This is what the apps will import in standalone mode
export { useThemeProvider };

// Wrapper component that uses MockThemeProvider
export const StandaloneThemeProvider = ({ children }: { children: React.ReactNode }) => {
  return <MockThemeProvider>{children}</MockThemeProvider>;
};

export default StandaloneThemeProvider;
