import sharedConfig from '@rofodio/config/tailwind-config';
/** @type {import('tailwindcss').Config} */

export default {
  // Extend the shared config
  ...sharedConfig,
  // Override content configuration for vault app
  content: {
    files: [
      ...sharedConfig.content.files,
      // Vault specific paths
      './index.html',
      './src/**/*.{js,jsx,ts,tsx}',
      // Host app paths
      '../host/src/**/*.{js,ts,jsx,tsx}',
    ],
    extract: sharedConfig.content.extract,
  },

  // Add app-specific theme extensions
  theme: {
    ...sharedConfig.theme,
    extend: {
      ...sharedConfig.theme.extend,
      animation: {
        'spin-slow': 'spin 20s linear infinite',
      },
      colors: {
        ...sharedConfig.theme.extend.colors,
        body: '#808081',
        mainText: '#101010',
        secondaryText: '#474747',
        borderColor: '#E4E5E7',
        body: '#4B5563',
        hoverText: '#1F2937',
      },
      // fontFamily: {
      //   sans: [
      //     'Poppins',
      //     'ui-sans-serif',
      //     'system-ui',
      //     '-apple-system',
      //     'BlinkMacSystemFont',
      //     'Segoe UI',
      //     'Roboto',
      //     'Helvetica Neue',
      //     'Arial',
      //     'sans-serif',
      //   ],
      // },
    },
  },
};
