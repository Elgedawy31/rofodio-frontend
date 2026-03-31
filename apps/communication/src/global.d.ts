/// <reference types="vite/client" />

declare module "vite-plugin-node-polyfills";
declare module "lodash.debounce";
// Declare module for tailwind config
declare module "@tailwindConfig" {
  import { Config } from "tailwindcss";
  const config: Config;
  export default config;
}

// Declare global variables
declare const global: any;

// Declare module types for files without type definitions
declare module "*.svg" {
  import * as React from "react";
  export const ReactComponent: React.FC<React.SVGProps<SVGSVGElement>>;
  const src: string;
  export default src;
}

declare module "*.jpg" {
  const content: string;
  export default content;
}

declare module "*.png" {
  const content: string;
  export default content;
}

declare module "*.json" {
  const content: Record<string, any>;
  export default content;
}

// Type definitions for event-source-polyfill
declare module "event-source-polyfill" {
  export class EventSourcePolyfill {
    constructor(
      url: string,
      options?: { headers?: Record<string, string>; withCredentials?: boolean }
    );
    onmessage: (event: MessageEvent) => void;
    onerror: (event: Event) => void;
    close(): void;
  }
}

// Add more module declarations as needed
