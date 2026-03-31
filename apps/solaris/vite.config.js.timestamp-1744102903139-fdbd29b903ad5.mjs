// vite.config.js
import path from "path";
import { defineConfig } from "file:///Users/zeyad/Code/Work/rofodio/node_modules/.pnpm/vite@5.4.17_@types+node@22.14.0/node_modules/vite/dist/node/index.js";
import react from "file:///Users/zeyad/Code/Work/rofodio/node_modules/.pnpm/@vitejs+plugin-react@4.3.4_vite@5.4.17/node_modules/@vitejs/plugin-react/dist/index.mjs";
import { nodePolyfills } from "file:///Users/zeyad/Code/Work/rofodio/node_modules/.pnpm/vite-plugin-node-polyfills@0.22.0_vite@5.4.17/node_modules/vite-plugin-node-polyfills/dist/index.js";
import inject from "file:///Users/zeyad/Code/Work/rofodio/node_modules/.pnpm/@rollup+plugin-inject@5.0.5/node_modules/@rollup/plugin-inject/dist/es/index.js";
import { visualizer } from "file:///Users/zeyad/Code/Work/rofodio/node_modules/.pnpm/rollup-plugin-visualizer@5.14.0/node_modules/rollup-plugin-visualizer/dist/plugin/index.js";
import { imagetools } from "file:///Users/zeyad/Code/Work/rofodio/node_modules/.pnpm/vite-imagetools@7.0.5/node_modules/vite-imagetools/dist/index.js";
import federation from "file:///Users/zeyad/Code/Work/rofodio/node_modules/.pnpm/@originjs+vite-plugin-federation@1.4.0/node_modules/@originjs/vite-plugin-federation/dist/index.mjs";
var __vite_injected_original_dirname =
  "/Users/zeyad/Code/Work/rofodio/apps/solaris";
var vite_config_default = defineConfig({
  define: {
    "process.env": process.env,
    global: "globalThis",
  },
  plugins: [
    federation({
      name: "rofodioSolaris",
      filename: "remoteEntry.js",
      exposes: {
        "./rofodioSolaris": "./src/App",
      },
      shared: {
        // @ts-expect-error ignore for now
        react: {
          singleton: true,
          eager: true,
          requiredVersion: "^18.2.0",
        },
        "react-dom": {
          singleton: true,
          requiredVersion: "^18.2.0",
        },
        "react-redux": {
          singleton: true,
          requiredVersion: "^9.1.2",
        },
        "react-router-dom": {
          singleton: true,
          requiredVersion: "^6.23.0",
        },
      },
    }),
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
      "@tailwindConfig": path.resolve(
        __vite_injected_original_dirname,
        "tailwind.config.js"
      ),
      stream: "stream-browserify",
      crypto: "crypto-browserify",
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
    chunkSizeWarningLimit: 1e3,
    sourcemap: false,
  },
  server: {
    port: 5007,
    host: true,
  },
  preview: {
    port: 5007,
  },
});
export { vite_config_default as default };
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcuanMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCIvVXNlcnMvemV5YWQvQ29kZS9Xb3JrL3JvZm9kaW8vYXBwcy9zb2xhcmlzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCIvVXNlcnMvemV5YWQvQ29kZS9Xb3JrL3JvZm9kaW8vYXBwcy9zb2xhcmlzL3ZpdGUuY29uZmlnLmpzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9Vc2Vycy96ZXlhZC9Db2RlL1dvcmsvcm9mb2Rpby9hcHBzL3NvbGFyaXMvdml0ZS5jb25maWcuanNcIjtpbXBvcnQgcGF0aCBmcm9tIFwicGF0aFwiO1xuaW1wb3J0IHsgZGVmaW5lQ29uZmlnIH0gZnJvbSBcInZpdGVcIjtcbmltcG9ydCByZWFjdCBmcm9tIFwiQHZpdGVqcy9wbHVnaW4tcmVhY3RcIjtcbmltcG9ydCB7IG5vZGVQb2x5ZmlsbHMgfSBmcm9tIFwidml0ZS1wbHVnaW4tbm9kZS1wb2x5ZmlsbHNcIjtcbmltcG9ydCBpbmplY3QgZnJvbSBcIkByb2xsdXAvcGx1Z2luLWluamVjdFwiO1xuaW1wb3J0IHsgdmlzdWFsaXplciB9IGZyb20gXCJyb2xsdXAtcGx1Z2luLXZpc3VhbGl6ZXJcIjtcbmltcG9ydCB7IGltYWdldG9vbHMgfSBmcm9tIFwidml0ZS1pbWFnZXRvb2xzXCI7XG5pbXBvcnQgZmVkZXJhdGlvbiBmcm9tIFwiQG9yaWdpbmpzL3ZpdGUtcGx1Z2luLWZlZGVyYXRpb25cIjtcblxuZXhwb3J0IGRlZmF1bHQgZGVmaW5lQ29uZmlnKHtcbiAgZGVmaW5lOiB7XG4gICAgXCJwcm9jZXNzLmVudlwiOiBwcm9jZXNzLmVudixcbiAgICBnbG9iYWw6IFwiZ2xvYmFsVGhpc1wiLFxuICB9LFxuICBwbHVnaW5zOiBbXG4gICAgZmVkZXJhdGlvbih7XG4gICAgICBuYW1lOiBcInJvZm9kaW9Tb2xhcmlzXCIsXG4gICAgICBmaWxlbmFtZTogXCJyZW1vdGVFbnRyeS5qc1wiLFxuICAgICAgZXhwb3Nlczoge1xuICAgICAgICBcIi4vcm9mb2Rpb1NvbGFyaXNcIjogXCIuL3NyYy9BcHBcIixcbiAgICAgIH0sXG4gICAgICBzaGFyZWQ6IHtcbiAgICAgICAgLy8gQHRzLWV4cGVjdC1lcnJvciBpZ25vcmUgZm9yIG5vd1xuICAgICAgICByZWFjdDogeyBzaW5nbGV0b246IHRydWUsXG4gICAgICAgICAgZWFnZXI6IHRydWUgLFxuICAgICAgICAgIHJlcXVpcmVkVmVyc2lvbjogJ14xOC4yLjAnLFxuICAgICAgICB9LFxuICAgICAgICAncmVhY3QtZG9tJzoge1xuICAgICAgICAgIHNpbmdsZXRvbjogdHJ1ZSxcbiAgICAgICAgICByZXF1aXJlZFZlcnNpb246ICdeMTguMi4wJyxcbiAgICAgICAgfSxcbiAgICAgICAgJ3JlYWN0LXJlZHV4Jzoge1xuICAgICAgICAgIHNpbmdsZXRvbjogdHJ1ZSxcbiAgICAgICAgICByZXF1aXJlZFZlcnNpb246ICdeOS4xLjInLFxuICAgICAgICB9LFxuICAgICAgICAncmVhY3Qtcm91dGVyLWRvbSc6IHtcbiAgICAgICAgICBzaW5nbGV0b246IHRydWUsXG4gICAgICAgICAgcmVxdWlyZWRWZXJzaW9uOiAnXjYuMjMuMCcsXG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KSxcbiAgICByZWFjdCgpLFxuICAgIG5vZGVQb2x5ZmlsbHMoe1xuICAgICAgcHJvdG9jb2xJbXBvcnRzOiB0cnVlLFxuICAgICAgZ2xvYmFsczoge1xuICAgICAgICBCdWZmZXI6IHRydWUsXG4gICAgICAgIHByb2Nlc3M6IHRydWUsXG4gICAgICAgIGdsb2JhbDogdHJ1ZSxcbiAgICAgIH0sXG4gICAgfSksXG4gICAgaW1hZ2V0b29scygpLFxuICAgIHZpc3VhbGl6ZXIoe1xuICAgICAgZmlsZW5hbWU6IFwiZGlzdC9zdGF0cy5odG1sXCIsXG4gICAgICBnemlwU2l6ZTogdHJ1ZSxcbiAgICAgIGJyb3RsaVNpemU6IHRydWUsXG4gICAgfSksXG4gIF0sXG4gIHJlc29sdmU6IHtcbiAgICBhbGlhczoge1xuICAgICAgXCJAdGFpbHdpbmRDb25maWdcIjogcGF0aC5yZXNvbHZlKF9fZGlybmFtZSwgXCJ0YWlsd2luZC5jb25maWcuanNcIiksXG4gICAgICBzdHJlYW06IFwic3RyZWFtLWJyb3dzZXJpZnlcIixcbiAgICAgIGNyeXB0bzogXCJjcnlwdG8tYnJvd3NlcmlmeVwiLFxuICAgIH0sXG4gIH0sXG4gIG9wdGltaXplRGVwczoge1xuICAgIGV4Y2x1ZGU6IFtcImpzLWJpZy1kZWNpbWFsXCIsIFwiQG9yaWdpbmpzL3ZpdGUtcGx1Z2luLWZlZGVyYXRpb25cIl0sXG4gICAgZXNidWlsZE9wdGlvbnM6IHtcbiAgICAgIGRlZmluZToge1xuICAgICAgICBnbG9iYWw6IFwiZ2xvYmFsVGhpc1wiLFxuICAgICAgfSxcbiAgICB9LFxuICAgIGluY2x1ZGU6IFtcbiAgICAgIFwiQHRhaWx3aW5kQ29uZmlnXCIsXG4gICAgICBcImNyeXB0by1icm93c2VyaWZ5XCIsXG4gICAgICBcInN0cmVhbS1icm93c2VyaWZ5XCIsXG4gICAgICBcImJ1ZmZlclwiLFxuICAgIF0sXG4gIH0sXG4gIGJ1aWxkOiB7XG4gICAgbW9kdWxlUHJlbG9hZDogZmFsc2UsXG4gICAgLy8gdGFyZ2V0OiBcImVzbmV4dFwiLFxuICAgIHRhcmdldDogXCJjaHJvbWU4OVwiLFxuICAgIG1pbmlmeTogZmFsc2UsXG4gICAgY3NzQ29kZVNwbGl0OiBmYWxzZSxcbiAgICBjb21tb25qc09wdGlvbnM6IHtcbiAgICAgIHRyYW5zZm9ybU1peGVkRXNNb2R1bGVzOiB0cnVlLFxuICAgIH0sXG4gICAgcm9sbHVwT3B0aW9uczoge1xuICAgICAgcGx1Z2luczogW1xuICAgICAgICBpbmplY3Qoe1xuICAgICAgICAgIEJ1ZmZlcjogW1wiYnVmZmVyXCIsIFwiQnVmZmVyXCJdLFxuICAgICAgICAgIHByb2Nlc3M6IFwicHJvY2Vzcy9icm93c2VyXCIsXG4gICAgICAgICAgZ2xvYmFsOiBbcGF0aC5yZXNvbHZlKFwic3JjL2dsb2JhbC5qc1wiKSwgXCJnbG9iYWxcIl0sXG4gICAgICAgIH0pLFxuICAgICAgXSxcbiAgICAgIG91dHB1dDoge1xuICAgICAgICBtYW51YWxDaHVua3M6IHtcbiAgICAgICAgICB2ZW5kb3I6IFtcbiAgICAgICAgICAgIFwicmVhY3RcIixcbiAgICAgICAgICAgIFwicmVhY3QtZG9tXCIsXG4gICAgICAgICAgICBcInJlYWN0LXJvdXRlci1kb21cIixcbiAgICAgICAgICAgIFwiQHJlZHV4anMvdG9vbGtpdFwiLFxuICAgICAgICAgICAgXCJyZWFjdC1yZWR1eFwiLFxuICAgICAgICAgICAgXCJheGlvc1wiLFxuICAgICAgICAgIF0sXG4gICAgICAgICAgXCJ1aS1jb21wb25lbnRzXCI6IFtcImx1Y2lkZS1yZWFjdFwiLCBcIkBpbnRlcm5hdGlvbmFsaXplZC9kYXRlXCJdLFxuICAgICAgICAgIFwiZG5kLWtpdFwiOiBbXG4gICAgICAgICAgICBcIkBkbmQta2l0L2NvcmVcIixcbiAgICAgICAgICAgIFwiQGRuZC1raXQvc29ydGFibGVcIixcbiAgICAgICAgICAgIFwiQGRuZC1raXQvdXRpbGl0aWVzXCIsXG4gICAgICAgICAgXSxcbiAgICAgICAgICBjaGFydHM6IFtcImNoYXJ0LmpzXCIsIFwiY2hhcnRqcy1hZGFwdGVyLW1vbWVudFwiXSxcbiAgICAgICAgICBlZGl0b3JzOiBbXCJAdGlueW1jZS90aW55bWNlLXJlYWN0XCIsIFwicmVhY3QtcXVpbGxcIiwgXCJxdWlsbFwiXSxcbiAgICAgICAgfSxcbiAgICAgICAgYXNzZXRGaWxlTmFtZXM6IChhc3NldEluZm8pID0+IHtcbiAgICAgICAgICBsZXQgZXh0VHlwZSA9IGFzc2V0SW5mby5uYW1lLnNwbGl0KFwiLlwiKS5hdCgxKTtcbiAgICAgICAgICBpZiAoL3BuZ3xqcGU/Z3xzdmd8Z2lmfHRpZmZ8Ym1wfGljby9pLnRlc3QoZXh0VHlwZSkpIHtcbiAgICAgICAgICAgIGV4dFR5cGUgPSBcImltZ1wiO1xuICAgICAgICAgIH0gZWxzZSBpZiAoL3dvZmZ8d29mZjJ8dHRmfG90Znxlb3QvaS50ZXN0KGV4dFR5cGUpKSB7XG4gICAgICAgICAgICBleHRUeXBlID0gXCJmb250c1wiO1xuICAgICAgICAgIH1cbiAgICAgICAgICByZXR1cm4gYGFzc2V0cy8ke2V4dFR5cGV9L1tuYW1lXS1baGFzaF1bZXh0bmFtZV1gO1xuICAgICAgICB9LFxuICAgICAgfSxcbiAgICB9LFxuICAgIGNodW5rU2l6ZVdhcm5pbmdMaW1pdDogMTAwMCxcbiAgICBzb3VyY2VtYXA6IGZhbHNlLFxuICB9LFxuICBzZXJ2ZXI6IHtcbiAgICBwb3J0OiA1MDA3LFxuICAgIGhvc3Q6IHRydWUsXG4gIH0sXG4gIHByZXZpZXc6IHtcbiAgICBwb3J0OiA1MDA3LFxuICB9LFxufSk7XG4iXSwKICAibWFwcGluZ3MiOiAiO0FBQW1ULE9BQU8sVUFBVTtBQUNwVSxTQUFTLG9CQUFvQjtBQUM3QixPQUFPLFdBQVc7QUFDbEIsU0FBUyxxQkFBcUI7QUFDOUIsT0FBTyxZQUFZO0FBQ25CLFNBQVMsa0JBQWtCO0FBQzNCLFNBQVMsa0JBQWtCO0FBQzNCLE9BQU8sZ0JBQWdCO0FBUHZCLElBQU0sbUNBQW1DO0FBU3pDLElBQU8sc0JBQVEsYUFBYTtBQUFBLEVBQzFCLFFBQVE7QUFBQSxJQUNOLGVBQWUsUUFBUTtBQUFBLElBQ3ZCLFFBQVE7QUFBQSxFQUNWO0FBQUEsRUFDQSxTQUFTO0FBQUEsSUFDUCxXQUFXO0FBQUEsTUFDVCxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixTQUFTO0FBQUEsUUFDUCxvQkFBb0I7QUFBQSxNQUN0QjtBQUFBLE1BQ0EsUUFBUTtBQUFBO0FBQUEsUUFFTixPQUFPO0FBQUEsVUFBRSxXQUFXO0FBQUEsVUFDbEIsT0FBTztBQUFBLFVBQ1AsaUJBQWlCO0FBQUEsUUFDbkI7QUFBQSxRQUNBLGFBQWE7QUFBQSxVQUNYLFdBQVc7QUFBQSxVQUNYLGlCQUFpQjtBQUFBLFFBQ25CO0FBQUEsUUFDQSxlQUFlO0FBQUEsVUFDYixXQUFXO0FBQUEsVUFDWCxpQkFBaUI7QUFBQSxRQUNuQjtBQUFBLFFBQ0Esb0JBQW9CO0FBQUEsVUFDbEIsV0FBVztBQUFBLFVBQ1gsaUJBQWlCO0FBQUEsUUFDbkI7QUFBQSxNQUNGO0FBQUEsSUFDRixDQUFDO0FBQUEsSUFDRCxNQUFNO0FBQUEsSUFDTixjQUFjO0FBQUEsTUFDWixpQkFBaUI7QUFBQSxNQUNqQixTQUFTO0FBQUEsUUFDUCxRQUFRO0FBQUEsUUFDUixTQUFTO0FBQUEsUUFDVCxRQUFRO0FBQUEsTUFDVjtBQUFBLElBQ0YsQ0FBQztBQUFBLElBQ0QsV0FBVztBQUFBLElBQ1gsV0FBVztBQUFBLE1BQ1QsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLElBQ2QsQ0FBQztBQUFBLEVBQ0g7QUFBQSxFQUNBLFNBQVM7QUFBQSxJQUNQLE9BQU87QUFBQSxNQUNMLG1CQUFtQixLQUFLLFFBQVEsa0NBQVcsb0JBQW9CO0FBQUEsTUFDL0QsUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLElBQ1Y7QUFBQSxFQUNGO0FBQUEsRUFDQSxjQUFjO0FBQUEsSUFDWixTQUFTLENBQUMsa0JBQWtCLGtDQUFrQztBQUFBLElBQzlELGdCQUFnQjtBQUFBLE1BQ2QsUUFBUTtBQUFBLFFBQ04sUUFBUTtBQUFBLE1BQ1Y7QUFBQSxJQUNGO0FBQUEsSUFDQSxTQUFTO0FBQUEsTUFDUDtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBQUEsRUFDQSxPQUFPO0FBQUEsSUFDTCxlQUFlO0FBQUE7QUFBQSxJQUVmLFFBQVE7QUFBQSxJQUNSLFFBQVE7QUFBQSxJQUNSLGNBQWM7QUFBQSxJQUNkLGlCQUFpQjtBQUFBLE1BQ2YseUJBQXlCO0FBQUEsSUFDM0I7QUFBQSxJQUNBLGVBQWU7QUFBQSxNQUNiLFNBQVM7QUFBQSxRQUNQLE9BQU87QUFBQSxVQUNMLFFBQVEsQ0FBQyxVQUFVLFFBQVE7QUFBQSxVQUMzQixTQUFTO0FBQUEsVUFDVCxRQUFRLENBQUMsS0FBSyxRQUFRLGVBQWUsR0FBRyxRQUFRO0FBQUEsUUFDbEQsQ0FBQztBQUFBLE1BQ0g7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLGNBQWM7QUFBQSxVQUNaLFFBQVE7QUFBQSxZQUNOO0FBQUEsWUFDQTtBQUFBLFlBQ0E7QUFBQSxZQUNBO0FBQUEsWUFDQTtBQUFBLFlBQ0E7QUFBQSxVQUNGO0FBQUEsVUFDQSxpQkFBaUIsQ0FBQyxnQkFBZ0IseUJBQXlCO0FBQUEsVUFDM0QsV0FBVztBQUFBLFlBQ1Q7QUFBQSxZQUNBO0FBQUEsWUFDQTtBQUFBLFVBQ0Y7QUFBQSxVQUNBLFFBQVEsQ0FBQyxZQUFZLHdCQUF3QjtBQUFBLFVBQzdDLFNBQVMsQ0FBQywwQkFBMEIsZUFBZSxPQUFPO0FBQUEsUUFDNUQ7QUFBQSxRQUNBLGdCQUFnQixDQUFDLGNBQWM7QUFDN0IsY0FBSSxVQUFVLFVBQVUsS0FBSyxNQUFNLEdBQUcsRUFBRSxHQUFHLENBQUM7QUFDNUMsY0FBSSxrQ0FBa0MsS0FBSyxPQUFPLEdBQUc7QUFDbkQsc0JBQVU7QUFBQSxVQUNaLFdBQVcsMEJBQTBCLEtBQUssT0FBTyxHQUFHO0FBQ2xELHNCQUFVO0FBQUEsVUFDWjtBQUNBLGlCQUFPLFVBQVUsT0FBTztBQUFBLFFBQzFCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBLHVCQUF1QjtBQUFBLElBQ3ZCLFdBQVc7QUFBQSxFQUNiO0FBQUEsRUFDQSxRQUFRO0FBQUEsSUFDTixNQUFNO0FBQUEsSUFDTixNQUFNO0FBQUEsRUFDUjtBQUFBLEVBQ0EsU0FBUztBQUFBLElBQ1AsTUFBTTtBQUFBLEVBQ1I7QUFDRixDQUFDOyIsCiAgIm5hbWVzIjogW10KfQo=
