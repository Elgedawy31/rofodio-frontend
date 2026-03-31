import path from "path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import federation from "@originjs/vite-plugin-federation";
import { nodePolyfills } from "vite-plugin-node-polyfills";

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
            name: "crm",
            filename: "remoteEntry.js",
            exposes: {
              "./crm": "./src/App",
            },
            remotes: {
              host:
                process.env.VITE_HOST_REMOTE_URL ||
                "http://localhost:9000/assets/remoteEntry.js",
            },
            shared: {
              react: {
                // @ts-expect-error ignore
                singleton: true,
                eager: true,
                requiredVersion: "18.2.0",
              },
              "react-dom": {
                // @ts-expect-error ignore
                singleton: true,
                eager: true,
                requiredVersion: "18.2.0",
              },
              "react-redux": {
                // @ts-expect-error ignore
                singleton: true,
                eager: true,
                requiredVersion: "9.1.2",
              },
              "react-router-dom": {
                // @ts-expect-error ignore
                singleton: true,
                eager: true,
                requiredVersion: "6.23.0",
              },
              "@tanstack/react-query": {
                // @ts-expect-error ignore
                singleton: true,
                eager: true,
                requiredVersion: "*",
              },
              zustand: {
                // @ts-expect-error ignore
                singleton: true,
                eager: true,
                requiredVersion: "*",
              },
              "@reduxjs/toolkit": {
                // @ts-expect-error ignore
                singleton: true,
                eager: true,
                requiredVersion: "*",
              },
              "@xyflow/react": {
                // @ts-expect-error ignore
                singleton: true,
                eager: true,
                requiredVersion: "*",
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
  ],
  resolve: {
    alias: {
      "@tailwindConfig": path.resolve(__dirname, "tailwind.config.ts"),
      "@": path.resolve(__dirname, "./src"),
      "@components": path.resolve(__dirname, "./src/components"),
      "@utils": path.resolve(__dirname, "./src/utils"),
      "@assets": path.resolve(__dirname, "./src/assets"),
      // Add alias for host/theme-context in standalone mode
      ...(isStandalone
        ? {
            "host/theme-context": "@rofodio/utils/standalone-theme-context",
            "host/call-context": "@rofodio/utils/standalone-call-context",
          }
        : {}),
    },
  },
  build: {
    target: "esnext",
    modulePreload: true,
    cssCodeSplit: false,
    minify: false,
    rollupOptions: {
      output: {
        manualChunks: {
          // Group major vendor libraries
          "vendor-react": ["react", "react-dom", "react-router-dom"],
          "vendor-ui": ["@xyflow/react"],
        },
      },
    },
  },
  server: {
    port: 5005,
    host: true,
  },
  preview: {
    port: 5005,
  },
  base: process.env.VITE_BASE || "/",
});
