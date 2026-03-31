/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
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
