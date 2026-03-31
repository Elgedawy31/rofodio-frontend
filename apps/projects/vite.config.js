var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
import path from "path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import federation from "@originjs/vite-plugin-federation";
import { nodePolyfills } from "vite-plugin-node-polyfills";
process.env = Object.assign(process.env, loadEnv("production", process.cwd(), ""));
// Check if we're running in standalone mode
var isStandalone = process.env.VITE_STANDALONE === "true";
export default defineConfig({
    define: {
        "process.env": process.env,
        global: "globalThis",
    },
    plugins: __spreadArray(__spreadArray([], (!isStandalone
        ? [
            federation({
                name: "projects",
                filename: "remoteEntry.js",
                exposes: {
                    "./projects": "./src/App",
                },
                remotes: {
                    host: process.env.VITE_HOST_REMOTE_URL ||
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
                },
            }),
        ]
        : []), true), [
        react(),
        nodePolyfills({
            protocolImports: true,
            globals: {
                Buffer: true,
                process: true,
                global: true,
            },
        }),
    ], false),
    resolve: {
        alias: __assign({ "@tailwindConfig": path.resolve(__dirname, "tailwind.config.ts"), "@": path.resolve(__dirname, "./src"), "@components": path.resolve(__dirname, "./src/components"), "@utils": path.resolve(__dirname, "./src/utils"), "@assets": path.resolve(__dirname, "./src/assets") }, (isStandalone
            ? {
                "host/theme-context": "@rofodio/utils/standalone-theme-context",
                "host/call-context": "@rofodio/utils/standalone-call-context",
            }
            : {})),
    },
    build: {
        target: "esnext",
        modulePreload: false,
        cssCodeSplit: false,
        rollupOptions: {
            output: {
                manualChunks: {
                    vendor: ["react", "react-dom", "react-router-dom"],
                    ui: ["@heroui/react", "@heroui/button", "@heroui/card", "@heroui/input"],
                    editor: ["@tiptap/react", "@tiptap/starter-kit", "@tiptap/extension-bubble-menu"],
                    charts: ["chart.js", "chartjs-adapter-moment"],
                    utils: ["axios", "date-fns", "dayjs", "moment"],
                },
            },
            // Reduce memory usage during build
            maxParallelFileOps: 2,
        },
        // Reduce memory usage
        chunkSizeWarningLimit: 1000,
        minify: 'terser',
        terserOptions: {
            compress: {
                drop_console: true,
                drop_debugger: true,
            },
        },
    },
    server: {
        port: 5009,
        host: true,
    },
    preview: {
        port: 5009,
    },
    base: process.env.VITE_BASE || "/",
});
