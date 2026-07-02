
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { AuthService } from "../services/auth.service";

interface User {
  id: number;
  email: string;
}

interface AuthState {
  token: string | null;
  user: User | null;

  setToken: (token: string | null) => void;
  setUser: (user: User | null) => void;
  logout: () => void;

  validate(): Promise<boolean>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,

      setToken: (token) => set({ token }),

      setUser: (user) => set({ user }),

      logout: () =>
        set({
          token: null,
          user: null,
        }),

      validate: async () => {
        const { token } = get();

        if (!token) {
          return false;
        }

        try {
          const { data } = await AuthService.me();
          set({ user: data });

          return true;
        } catch {
          set({
            token: null,
            user: null,
          });

          return false;
        }
      },
    }),
    {
      name: "auth-storage",
    }
  )
);