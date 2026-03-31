/* eslint-disable prettier/prettier */
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import federation from "@originjs/vite-plugin-federation";

process.env = Object.assign(
  process.env,
  loadEnv("production", process.cwd(), "")
);

export default defineConfig({
  plugins: [
    federation({
      name: "host",
      filename: "remoteEntry.js",
      exposes: {
        "./theme-context": "./src/context/ThemeContext.tsx",
        "./call-context": "./src/context/CallContext.tsx",
        "./videoCall-context": "./src/context/VideoCallContext.tsx",
      },
      remotes: {
        email:
          process.env.VITE_EMAIL_REMOTE_URL ||
          "http://localhost:5002/assets/remoteEntry.js",
        communication:
          process.env.VITE_COMMUNICATION_REMOTE_URL ||
          "http://localhost:5003/assets/remoteEntry.js",
        teamapp:
          process.env.VITE_TEAMAPP_REMOTE_URL ||
          "http://localhost:5004/assets/remoteEntry.js",
        crm:
          process.env.VITE_CRM_REMOTE_URL ||
          "http://localhost:5005/assets/remoteEntry.js",
        messenger:
          process.env.VITE_MESSENGER_REMOTE_URL ||
          "http://localhost:5006/assets/remoteEntry.js",
        solaris:
          process.env.VITE_SOLARIS_REMOTE_URL ||
          "http://localhost:5007/assets/remoteEntry.js",
        calendar:
          process.env.VITE_CALENDAR_REMOTE_URL ||
          "http://localhost:5008/assets/remoteEntry.js",
        projects:
          process.env.VITE_PROJECTS_REMOTE_URL ||
          "http://localhost:5009/assets/remoteEntry.js",
        vault:
          process.env.VITE_VAULT_REMOTE_URL ||
          "http://localhost:5010/assets/remoteEntry.js",
      },
      // shared: [
      //   "react",
      //   "react-dom",
      //   "react-redux",
      //   "zustand",
      //   "@xyflow/react",
      //   "react-router-dom",
      //   "@tanstack/react-query",
      //   "@reduxjs/toolkit",
      // ],
      shared: {
        react: {
          // @ts-ignore
          singleton: true,
          eager: true,
          requiredVersion: "18.2.0",
          version: "18.2.0",
        },
        "react-dom": {
          singleton: true,
          eager: true,
          requiredVersion: "18.2.0",
          version: "18.2.0",
        },
        "react-redux": {
          singleton: true,
          eager: true,
          requiredVersion: "9.1.2",
          version: "9.1.2",
        },
        zustand: {
          singleton: true,
          eager: true,
          requiredVersion: "5.0.3",
          version: "5.0.3",
        },
        "@xyflow/react": {
          // @ts-ignore
          singleton: true,
          eager: true,
          requiredVersion: "12.5.6",
          version: "12.5.6",
        },
        "react-router-dom": {
          singleton: true,
          eager: true,
          requiredVersion: "6.23.0",
          version: "6.23.0",
        },
        "@tanstack/react-query": {
          singleton: true,
          eager: true,
          requiredVersion: "5.62.8",
          version: "5.62.8",
        },
        "@reduxjs/toolkit": {
          singleton: true,
          eager: true,
          requiredVersion: "2.5.0",
          version: "2.5.0",
        },
        "lucide-react": {
          singleton: true,
          eager: true,
          requiredVersion: "0.468.0",
          version: "0.468.0",
        },
      },
    }),
    react(),
    tsconfigPaths(),
  ],
  build: {
    target: "esnext",
    modulePreload: false,
    minify: false,
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        minifyInternalExports: false,
      },
    },
  },
  server: {
    port: 9000,
    proxy: {
      "/email-api": {
        target: "http://email.devglobal.io",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/email-api/, ""),
        secure: false,
      },
    },
  },
  preview: {
    port: 9000,
  },
});
