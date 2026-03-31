import { create } from "zustand";
import { User } from "@/types/user.type";
import { logout } from "../actions/auth";
import { parseCookies, destroyCookie } from "nookies";

interface UserState {
  user: User | null;
  token: string | null;
  profile: User | null;
  setCredentials: ({ user, token }: { user: User; token: string }) => Promise<void>;
  signOut: () => void;
  setProfile: (user: User) => void;
  initializeFromCookie: () => void;
}
function safeJsonParse<T>(value: string | null, fallback: T): T {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

const presentedUser = safeJsonParse<User | null>(localStorage.getItem("user"), null);

// Get initial state from cookie
const getInitialState = () => {
  const cookies = parseCookies();
  try {
    const credentials = {
      user: presentedUser,
      token: cookies.token,
    };
    return {
      user: credentials?.user || null,
      token: credentials?.token || null,
      profile: null,
    };
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : "Unknown error";
    return { user: null, token: null, profile: null, error: errorMessage };
  }
};

export const useUserStore = create<UserState>((set) => ({
  ...getInitialState(),
  setCredentials: async ({ user, token }) => {
    localStorage.setItem("user", JSON.stringify(user));
    set({ user, token });
  },
  signOut: () => {
    logout();
    destroyCookie(null, "token");
    localStorage.removeItem("user");
    set({ user: null, token: null, profile: null });
  },
  setProfile: (user) => {
    localStorage.setItem("user", JSON.stringify(user));
    set({ profile: user });
  },
  initializeFromCookie: () => {
    const initialState = getInitialState();
    set(initialState);
  },
}));
