import sharedConfig from "@rofodio/config/tailwind-config";
import { extract } from "fluid-tailwind";

/** @type {import('tailwindcss').Config} */
export default {
  // Extend the shared config
  ...sharedConfig,
  // Override content configuration for CRM app
  content: {
    files: [
      ...sharedConfig.content.files,
      // CRM app specific paths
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
        // CRM app specific primary color with DEFAULT
        primary: {
          DEFAULT: "rgb(var(--primary-500, 132 112 255))",
          ...sharedConfig.theme.extend.colors.primary,
        },
      },
    },
  },
};
