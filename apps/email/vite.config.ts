import path from "path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { nodePolyfills } from "vite-plugin-node-polyfills";
import inject from "@rollup/plugin-inject";
import { visualizer } from "rollup-plugin-visualizer";
import { imagetools } from "vite-imagetools";
import federation from "@originjs/vite-plugin-federation";

process.env = Object.assign(
  process.env,
  loadEnv("production", process.cwd(), "")
);

// Check if we're running in standalone mode
const isStandalone = process.env.VITE_STANDALONE === "true";

export default defineConfig({
  define: {
    "process.env": process.env,
    global: "globalThis",
  },
  plugins: [
    // Only use federation in non-standalone mode
    ...(!isStandalone
      ? [
          federation({
            name: "email",
            filename: "remoteEntry.js",
            exposes: {
              "./email": "./src/App",
            },
            remotes: {
              host:
                process.env.VITE_HOST_REMOTE_URL ||
                "http://localhost:9000/assets/remoteEntry.js",
            },
            shared: {
              react: {
                // @ts-ignore
                singleton: true,
                eager: true,
                requiredVersion: "^18.2.0",
              },
              "react-dom": {
                // @ts-ignore
                singleton: true,
                requiredVersion: "^18.2.0",
              },
              "react-redux": {
                // @ts-ignore
                singleton: true,
                requiredVersion: "^9.1.2",
              },
              "react-router-dom": {
                // @ts-ignore
                singleton: true,
                requiredVersion: "^6.23.0",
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
    imagetools(),
    visualizer({
      filename: "dist/stats.html",
      gzipSize: true,
      brotliSize: true,
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
      "@tailwindConfig": path.resolve(__dirname, "tailwind.config.js"),
      stream: "stream-browserify",
      crypto: "crypto-browserify",
      // Add alias for host/theme-context in standalone mode
      ...(isStandalone
        ? {
            "host/theme-context": "@rofodio/utils/standalone-theme-context",
            "host/call-context": "@rofodio/utils/standalone-call-context",
          }
        : {}),
    },
  },
  optimizeDeps: {
    exclude: ["js-big-decimal", "@originjs/vite-plugin-federation"],
    esbuildOptions: {
      define: {
        global: "globalThis",
      },
    },
    include: [
      "react",
      "react-dom",
      "react-router-dom",
      "@tailwindConfig",
      "crypto-browserify",
      "stream-browserify",
      "buffer",
    ],
  },
  build: {
    modulePreload: false,
    target: "esnext",
    // target: "chrome89",
    minify: false,
    cssCodeSplit: false,
    commonjsOptions: {
      transformMixedEsModules: true,
    },
    rollupOptions: {
      plugins: [
        inject({
          Buffer: ["buffer", "Buffer"],
          process: "process/browser",
          global: [path.resolve("src/global.js"), "global"],
        }),
      ],
      output: {
        manualChunks: {
          vendor: [
            "react",
            "react-dom",
            "react-router-dom",
            "@reduxjs/toolkit",
            "react-redux",
            "axios",
          ],
          "ui-components": ["lucide-react"],
        },
      },
    },
    chunkSizeWarningLimit: 1000,
    sourcemap: false,
  },
  server: {
    port: 5002,
    host: true,
    cors: true,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,OPTIONS",
      "Access-Control-Allow-Headers": "X-Requested-With, Content-Type, Origin",
      "Content-Type": "application/javascript",
    },
  },
  preview: {
    port: 5002,
  },
  base: process.env.VITE_BASE || "/",
});
