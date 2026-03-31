// types/vite-plugin-federation.d.ts
import '@originjs/vite-plugin-federation';

declare module '@originjs/vite-plugin-federation' {
  interface SharedConfig {
    singleton?: boolean;
    eager?: boolean;
    requiredVersion?: string;
  }
}