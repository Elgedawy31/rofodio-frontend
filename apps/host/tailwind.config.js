import sharedConfig from "@rofodio/config/tailwind-config";
import { extract } from "fluid-tailwind";

/** @type {import('tailwindcss').Config} */
export default {
  // Extend the shared config
  ...sharedConfig,
  // Override content configuration for host app
  content: {
    files: [
      ...sharedConfig.content.files,
      // Host app specific paths
      "./src/**/*.{js,ts,jsx,tsx}",
      // Federated app paths
      "../communication/src/**/*.{js,ts,jsx,tsx}",
      "../teamapp/src/**/*.{js,ts,jsx,tsx}",
      "../crm/src/**/*.{js,ts,jsx,tsx}",
      "../calendar/src/**/*.{js,ts,jsx,tsx}",
      "../email/src/**/*.{js,ts,jsx,tsx}",
      "../projects/src/**/*.{js,ts,jsx,tsx}",
      "../messenger/src/**/*.{js,ts,jsx,tsx}",
      "../solaris/src/**/*.{js,ts,jsx,tsx}",
      "../vault/src/**/*.{js,ts,jsx,tsx}",
      // Additional HeroUI components
      "./node_modules/@heroui/theme/dist/components/(button|snippet|code|input).js",
    ],
    extract,
  },
};
