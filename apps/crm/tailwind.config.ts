import type { Config } from "tailwindcss";
import sharedConfig from "@rofodio/config/tailwind-config";
import { extract } from "fluid-tailwind";

const config: Config = {
  // Extend the shared config
  ...sharedConfig,
  // Override content configuration for CRM app
  content: {
    files: [
      ...sharedConfig.content.files,
      // CRM app specific paths
      "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
      "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
      "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    extract,
  },
  // Add app-specific theme extensions
  theme: {
    ...sharedConfig.theme,
    extend: {
      ...sharedConfig.theme.extend,
      // CRM app specific animations
      animation: {
        ...sharedConfig.theme.extend.animation,
        gradient: "gradient 3s linear infinite",
      },
      keyframes: {
        ...sharedConfig.theme.extend.keyframes,
        gradient: {
          "0%": { backgroundPosition: "0% 0%" },
          "100%": { backgroundPosition: "200% 0%" },
        },
      },
      // CRM app specific primary color with DEFAULT
      colors: {
        ...sharedConfig.theme.extend.colors,
        primary: {
          DEFAULT: "rgb(var(--primary-500, 132 112 255))",
          ...sharedConfig.theme.extend.colors.primary,
        },
      },
    },
  },
};

export default config;
