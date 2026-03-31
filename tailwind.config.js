import sharedConfig from "@rofodio/config/tailwind-config";

/** @type {import('tailwindcss').Config} */
export default {
  // Extend the shared config
  ...sharedConfig,
  // Override content configuration for root
  content: {
    files: [
      ...sharedConfig.content.files,
      // Root specific paths
      "./index.html",
      "./src/**/*.{js,jsx,ts,tsx}",
    ],
    extract: sharedConfig.content.extract,
  },
};
