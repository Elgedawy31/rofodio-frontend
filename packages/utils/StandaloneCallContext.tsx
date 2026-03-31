import React from 'react';
import { MockThemeProvider } from './MockThemeProvider';
import { UseCall } from './CallContext'

// Re-export the useThemeProvider from ThemeContext
// This is what the apps will import in standalone mode
export { UseCall };

// Wrapper component that uses MockThemeProvider
export const StandaloneThemeProvider = ({ children }: { children: React.ReactNode }) => {
  return <MockThemeProvider>{children}</MockThemeProvider>;
};

export default StandaloneThemeProvider;
