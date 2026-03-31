import sharedConfig from "@rofodio/config/tailwind-config";

/** @type {import('tailwindcss').Config} */
export default {
  // Extend the shared config
  ...sharedConfig,
  // Override content configuration for messenger app
  content: {
    files: [
      ...sharedConfig.content.files,
      // Messenger app specific paths
      "./index.html",
      "./src/**/*.{js,jsx,ts,tsx}",
      // Host app paths
      "../host/src/**/*.{js,ts,jsx,tsx}",
    ],
    extract: sharedConfig.content.extract,
  },
};
