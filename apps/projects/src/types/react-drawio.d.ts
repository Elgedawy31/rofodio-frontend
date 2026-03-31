declare module 'react-drawio' {
  import React from 'react';

  interface DrawIoEmbedProps {
    style?: React.CSSProperties;
    options?: {
      configure?: {
        defaultFormat?: string;
        enabled?: boolean;
      };
      [key: string]: any;
    };
    onLoad?: () => void;
    [key: string]: any;
  }

  export const DrawIoEmbed: React.FC<DrawIoEmbedProps>;
}
