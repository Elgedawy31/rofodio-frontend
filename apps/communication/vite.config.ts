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

// https://vitejs.dev/config/
export default defineConfig({
  define: {
    "process.env": process.env,
    global: "globalThis",
  },
  resolve: {
    alias: {
      "@tailwindConfig": path.resolve(__dirname, "tailwind.config.js"),
      // Add alias for host/theme-context in standalone mode
      ...(isStandalone
        ? {
            "host/theme-context": "@rofodio/utils/standalone-theme-context",
            "host/call-context": "@rofodio/utils/standalone-call-context",
          }
        : {}),
    },
  },
  plugins: [
    react(),
    nodePolyfills({
      protocolImports: true,
      globals: {
        Buffer: true,
        process: true,
        global: true,
      },
    }),
    // Only use federation in non-standalone mode
    ...(!isStandalone
      ? [
          federation({
            name: "communication",
            filename: "remoteEntry.js",
            exposes: {
              "./communication": "./src/App",
            },
            remotes: {
              host:
                process.env.VITE_HOST_REMOTE_URL ||
                "http://localhost:9000/assets/remoteEntry.js",
            },
            shared: {
              // @ts-ignore
              react: {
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
              axios: {
                // @ts-ignore
                singleton: true,
                requiredVersion: "^1.7.7",
              },
            },
          }),
        ]
      : []),
  ],
  optimizeDeps: {
    exclude: ["js-big-decimal", "@originjs/vite-plugin-federation"],
    esbuildOptions: {
      define: {
        global: "globalThis",
      },
    },
    include: ["@tailwindConfig", "react-resizable/css/styles.css"],
  },
  build: {
    modulePreload: false,
    target: "esnext",
    minify: false,
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom", "react-router-dom"],
        },
      },
      external: ["react-resizable/css/styles.css"],
    },
  },
  server: {
    port: 5003,
    host: true,
  },
  preview: {
    port: 5003,
  },
  base: process.env.VITE_BASE || "/",
});
