import { SOCKET_URL } from "@/types/constants";
import { io, Socket } from "socket.io-client";

/**
 * Singleton class for managing Socket.IO connections
 */
class SocketClient {
  private static instance: SocketClient;
  private socket: Socket | null = null;
  private namespaces: Record<string, Socket> = {};
  private baseURL: string = "";

  private constructor() {
    this.baseURL = SOCKET_URL;
  }

  /**
   * Get the singleton instance
   */
  public static getInstance(): SocketClient {
    if (!SocketClient.instance) {
      SocketClient.instance = new SocketClient();
    }
    return SocketClient.instance;
  }

  /**
   * Format token to ensure it has the Bearer prefix
   * @param token Authentication token
   * @returns Formatted token with Bearer prefix
   */
  private formatToken(token?: string): string | undefined {
    if (!token) return undefined;

    // If token already starts with 'Bearer ', return it as is
    if (token.startsWith("Bearer ")) {
      return token;
    }

    // Otherwise, add the 'Bearer ' prefix
    return `Bearer ${token}`;
  }

  /**
   * Initialize the main socket connection
   * @param token Authentication token
   */
  public initialize(token?: string): void {
    if (!this.socket) {
      this.socket = io(this.baseURL, {
        auth: token ? { token: this.formatToken(token) } : undefined,
        autoConnect: true,
        withCredentials: true,
        transports: ["websocket", "polling"],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      });
    }
  }

  /**
   * Get or create a namespace socket
   * @param namespace The namespace to connect to
   * @param token Authentication token
   */
  public getNamespace(namespace: string, token: string | undefined): Socket {
    const formattedNs = namespace.startsWith("/") ? namespace : `/${namespace}`;

    if (!this.namespaces[formattedNs]) {
      this.namespaces[formattedNs] = io(`${this.baseURL}${formattedNs}`, {
        auth: this.socket?.auth,
        withCredentials: true,
        transports: ["websocket", "polling"],
      });
    }
    return this.namespaces[formattedNs];
  }

  /**
   * Get the main socket instance
   */
  public getSocket(): Socket | null {
    return this.socket;
  }

  /**
   * Disconnect all sockets
   */
  public disconnect(): void {
    if (this.socket?.connected) {
      this.socket.disconnect();
    }

    Object.values(this.namespaces).forEach((nsp) => {
      if (nsp.connected) {
        nsp.disconnect();
      }
    });

    this.namespaces = {};
  }
}

export const socketClient = SocketClient.getInstance();
