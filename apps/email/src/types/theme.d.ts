// remote-app/src/@types/theme.d.ts
declare module "host/theme-context" {
  import type { ReactNode } from "react";

  export interface ThemeContextType {
    currentTheme: "light" | "dark";
    changeCurrentTheme: (newTheme: "light" | "dark") => void;
  }

  export const ThemeProvider: ({
    children,
  }: {
    children: ReactNode;
  }) => JSX.Element;
  export const useThemeProvider: () => ThemeContextType;
}
