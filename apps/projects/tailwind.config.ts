import type { Config } from "tailwindcss";
import { heroui } from "@heroui/react";
import { designTokens } from "./src/css/design-tokens";

// Generate shades for the primary color
const generateShades = (cssVar: string, fallback = "132 112 255") => {
  return {
    50: `rgb(var(--primary-50, 241 238 255) / <alpha-value>)`,
    100: `rgb(var(--primary-100, 230 225 255) / <alpha-value>)`,
    200: `rgb(var(--primary-200, 210 203 255) / <alpha-value>)`,
    300: `rgb(var(--primary-300, 183 172 255) / <alpha-value>)`,
    400: `rgb(var(--primary-400, 156 140 255) / <alpha-value>)`,
    500: `rgb(var(--primary-500, ${fallback}) / <alpha-value>)`,
    600: `rgb(var(--primary-600, 117 95 248) / <alpha-value>)`,
    700: `rgb(var(--primary-700, 93 71 222) / <alpha-value>)`,
    800: `rgb(var(--primary-800, 70 52 177) / <alpha-value>)`,
    900: `rgb(var(--primary-900, 47 34 124) / <alpha-value>)`,
    950: `rgb(var(--primary-950, 28 19 87) / <alpha-value>)`,
  };
};

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
    "../../packages/ui/**/*.{js,ts,jsx,tsx}",
    "!../../packages/ui/**/node_modules/**",
  ],
  theme: {
    fontFamily: {
      sans: ["Inter", "system-ui", "sans-serif"],
    },
    extend: {
      colors: {
        main: {
          background: designTokens.colors.mainBackground,
          container: designTokens.colors.mainContainer,
          actions: designTokens.colors.mainActions,
        },
        text: {
          body: designTokens.colors.bodyText,
          title: designTokens.colors.title,
        },
        border: {
          DEFAULT: designTokens.colors.border,
        },
        nav: {
          side: designTokens.colors.sideNavBar,
        },
        primary: {
          DEFAULT: "rgb(var(--primary-600, 117 95 248))",
          ...generateShades("--primary"),
        },
      },
      spacing: designTokens.spacing,
      fontSize: designTokens.typography.fontSizes,
      fontWeight: designTokens.typography.fontWeights,
      lineHeight: designTokens.typography.lineHeights,
      borderRadius: designTokens.radius,
      boxShadow: designTokens.shadows,
      zIndex: designTokens.zIndex,
    },
  },
  darkMode: "class",
  plugins: [
    heroui({
      themes: {
        light: {
          colors: {
            background: "#FFFFFF",
            foreground: designTokens.colors.bodyText,
            primary: {
              DEFAULT: designTokens.colors.mainActions,
            },
          },
        },
        dark: {
          colors: {
            background: designTokens.colors.mainBackground,
            foreground: designTokens.colors.bodyText,
            primary: {
              DEFAULT: designTokens.colors.mainActions,
            },
          },
        },
      },
    }),
  ],
};

export default config;
