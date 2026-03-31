import sharedConfig from "@rofodio/config/tailwind-config";
import { extract } from "fluid-tailwind";

/** @type {import('tailwindcss').Config} */
export default {
  // Extend the shared config
  ...sharedConfig,
  // Override content configuration for projects app
  content: {
    files: [
      ...sharedConfig.content.files,
      // Projects app specific paths
      "./src/app/**/*.{js,ts,jsx,tsx}",
      "./src/pages/**/*.{js,ts,jsx,tsx}",
      "./src/components/**/*.{js,ts,jsx,tsx}",
      // Host app paths
      "../host/src/**/*.{js,ts,jsx,tsx}",
    ],
    extract,
  },
  // Add app-specific theme extensions
  theme: {
    ...sharedConfig.theme,
    extend: {
      ...sharedConfig.theme.extend,
      colors: {
        ...sharedConfig.theme.extend.colors,
        // Projects app specific primary color with DEFAULT
        primary: {
          DEFAULT: "rgb(var(--primary-600, 117 95 248))",
          ...sharedConfig.theme.extend.colors.primary,
        },
      },
    },
  },
};
