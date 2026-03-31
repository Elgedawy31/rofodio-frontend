// packages/utils/src/socketService.ts
import { io } from 'socket.io-client';
import Cookies from 'js-cookie';

declare global {
  interface Window {
    __ROFODIO_SOCKET__?: ReturnType<typeof io>;
  }
}

const getSocket = () => {
  if (typeof window === 'undefined') {
    // SSR guard
    return null;
  }

  if (!window.__ROFODIO_SOCKET__) {
    window.__ROFODIO_SOCKET__ = io(
      import.meta.env.VITE_API_SOCKET_URL!,
      {
        auth: { token: Cookies.get('token') },
        transports: ['websocket', 'polling', 'flashsocket']
      }
    );
  }

  return window.__ROFODIO_SOCKET__!;
};

export default getSocket();