"use client";

import { create } from "zustand";
import { getCurrentUser } from "@/features/auth/services/auth-service";
import type { User } from "@/features/auth/types/auth";

type AuthState = {
  user: User | null;
  isHydrating: boolean;
  hydrate: () => Promise<User>;
  setUser: (user: User) => void;
  clearUser: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isHydrating: false,
  hydrate: async () => {
    set({ isHydrating: true });
    try {
      const user = await getCurrentUser();
      set({ user });
      return user;
    } finally {
      set({ isHydrating: false });
    }
  },
  setUser: (user) => set({ user }),
  clearUser: () => set({ user: null }),
}));
