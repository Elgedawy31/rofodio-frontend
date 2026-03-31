import path from "path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { nodePolyfills } from "vite-plugin-node-polyfills";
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
            name: "solaris",
            filename: "remoteEntry.js",
            exposes: {
              "./solaris": "./src/App",
            },
            remotes: {
              host:
                process.env.VITE_HOST_REMOTE_URL ||
                "http://localhost:9000/assets/remoteEntry.js",
            },
            shared: {
              // @ts-expect-error ignore for now
              react: {
                singleton: true,
                eager: true,
                requiredVersion: "^18.2.0",
              },
              // @ts-expect-error ignore for now
              "react-dom": { singleton: true, requiredVersion: "^18.2.0" },
              // @ts-expect-error ignore for now
              "react-redux": { singleton: true, requiredVersion: "^9.1.2" },
              // @ts-expect-error ignore for now
              "react-router-dom": {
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
  ],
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
  optimizeDeps: {
    exclude: ["js-big-decimal", "@originjs/vite-plugin-federation"],
    esbuildOptions: {
      define: {
        global: "globalThis",
      },
    },
    include: ["@tailwindConfig"],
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
    },
  },
  server: {
    port: 5007,
    host: true,
  },
  preview: {
    port: 5007,
  },
  base: process.env.VITE_BASE || "/",
});
