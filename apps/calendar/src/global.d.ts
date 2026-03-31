declare module "@originjs/vite-plugin-federation" {
  export default function federation(options: any): any;
}

declare module "@tailwindConfig" {
  import { Config } from "tailwindcss";
  const config: Config;
  export default config;
}

declare module "vite-imagetools" {
  export const imagetools: () => any;
}

declare module "rollup-plugin-visualizer" {
  export const visualizer: (options: any) => any;
}

// Add global.js declaration
declare module "*/global.js" {
  const global: any;
  export default global;
}

// Add missing types for other modules as needed
declare module "*.svg" {
  const content: string;
  export default content;
}

declare module "*.png" {
  const content: string;
  export default content;
}

declare module "*.jpg" {
  const content: string;
  export default content;
}

// Add any other module declarations as needed
