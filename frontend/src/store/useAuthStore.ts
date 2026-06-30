// frontend/src/store/useAuthStore.ts
import { create } from "zustand";
import { jwtDecode } from "jwt-decode";

interface User {
  id: string;
  email: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  login: (token: string, user: User) => void;
  logout: () => void;
}

interface DecodedToken {
  sub: string;
  email: string;
}

const storedToken = localStorage.getItem("token");

function getUserFromToken(token: string | null): User | null {
  if (!token) return null;

  try {
    const decoded = jwtDecode<DecodedToken>(token);
    return { id: decoded.sub, email: decoded.email };
  } catch {
    localStorage.removeItem("token");
    return null;
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  user: getUserFromToken(storedToken),
  token: storedToken,
  login: (token, user) => {
    localStorage.setItem("token", token);
    set({ token, user });
  },
  logout: () => {
    localStorage.removeItem("token");
    set({ token: null, user: null });
  },
}));
