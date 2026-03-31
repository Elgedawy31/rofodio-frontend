import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { nodePolyfills } from 'vite-plugin-node-polyfills';
import inject from '@rollup/plugin-inject';
import { visualizer } from 'rollup-plugin-visualizer';
import federation from '@originjs/vite-plugin-federation';

process.env = Object.assign(process.env, loadEnv('production', process.cwd(), ''));

// Check if we're running in standalone mode
const isStandalone = process.env.VITE_STANDALONE === 'true';

export default defineConfig({
  define: {
    'process.env': process.env,
    global: 'globalThis',
  },
  plugins: [
    ...(!isStandalone
      ? [
          federation({
            name: 'vault',
            filename: 'remoteEntry.js',
            exposes: {
              './vault': './src/App',
            },
            remotes: {
              host:
                process.env.VITE_HOST_REMOTE_URL || 'http://localhost:9000/assets/remoteEntry.js',
            },
            shared: {
              react: {
                // @ts-expect-error for now
                singleton: true,
                eager: true,
                requiredVersion: '^18.2.0',
              },
              // @ts-expect-error for now
              'react-dom': { singleton: true, requiredVersion: '^18.2.0' },
              // @ts-expect-error for now
              'react-redux': { singleton: true, requiredVersion: '^9.1.2' },
              'react-router-dom': {
                // @ts-expect-error for now
                singleton: true,
                requiredVersion: '^6.23.0',
              },
            },
          }),
        ]
      : []),
    react(),
    nodePolyfills({
      protocolImports: true,
      globals: {
        Buffer: true,
        process: true,
        global: true,
      },
    }),
    visualizer({
      filename: 'dist/stats.html',
      gzipSize: true,
      brotliSize: true,
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@api': path.resolve(__dirname, 'src/api'),
      '@assets': path.resolve(__dirname, 'src/assets'),
      '@components': path.resolve(__dirname, 'src/components'),
      '@context': path.resolve(__dirname, 'src/context'),
      '@hooks': path.resolve(__dirname, 'src/hooks'),
      '@lib': path.resolve(__dirname, 'src/lib'),
      '@pages': path.resolve(__dirname, 'src/pages'),
      '@partials': path.resolve(__dirname, 'src/partials'),
      '@utils': path.resolve(__dirname, 'src/utils'),
      '@tailwindConfig': path.resolve(__dirname, 'tailwind.config.js'),
      stream: 'stream-browserify',
      crypto: 'crypto-browserify',
      // Add alias for host/theme-context in standalone mode
      ...(isStandalone
        ? {
            'host/theme-context': '@rofodio/utils/standalone-theme-context',
          }
        : {}),
    },
  },
  optimizeDeps: {
    exclude: ['js-big-decimal', '@originjs/vite-plugin-federation'],
    esbuildOptions: {
      define: {
        global: 'globalThis',
      },
    },
    include: [
      '@tailwindConfig',
      'crypto-browserify',
      'stream-browserify',
      'buffer',
      'react-resizable/css/styles.css',
    ],
  },
  build: {
    modulePreload: false,
    target: 'esnext',
    // target: "chrome89",
    minify: false,
    cssCodeSplit: false,
    commonjsOptions: {
      transformMixedEsModules: true,
    },
    rollupOptions: {
      plugins: [
        inject({
          Buffer: ['buffer', 'Buffer'],
          process: 'process/browser',
          global: [path.resolve('src/global.js'), 'global'],
        }),
      ],
      output: {
        manualChunks: {
          vendor: [
            'react',
            'react-dom',
            'react-router-dom',
            '@reduxjs/toolkit',
            'react-redux',
            'axios',
          ],
          'ui-components': ['lucide-react', '@internationalized/date'],
        },
      },
      external: ['react-resizable/css/styles.css'], // this avoids bundling it
    },
    chunkSizeWarningLimit: 1000,
    sourcemap: false,
  },
  server: {
    port: 5010,
    host: true,
  },
  preview: {
    port: 5010,
  },
  base: process.env.VITE_BASE || '/',
});
