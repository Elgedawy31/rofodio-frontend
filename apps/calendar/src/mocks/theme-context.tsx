import React, { createContext, useContext, useState, ReactNode } from 'react';

interface ThemeContextType {
  currentTheme: string;
  changeCurrentTheme: (theme: string) => void;
}

const MockThemeContext = createContext<ThemeContextType>({
  currentTheme: 'light',
  changeCurrentTheme: () => {}
});

export const useThemeProvider = () => useContext(MockThemeContext);

export const MockThemeProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setTheme] = useState('light');
  
  const changeCurrentTheme = (newTheme: string) => {
    setTheme(newTheme);
  };

  return (
    <MockThemeContext.Provider value={{ currentTheme: theme, changeCurrentTheme }}>
      {children}
    </MockThemeContext.Provider>
  );
};
