declare module '@originjs/vite-plugin-federation' {
  interface SharedConfig {
    singleton?: boolean;
    eager?: boolean;
    requiredVersion?: string;
  }
}
