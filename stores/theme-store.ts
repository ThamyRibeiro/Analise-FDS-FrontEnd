"use client";

import { create } from "zustand";

const THEME_KEY = "fds-theme";

function applyTheme(isDark: boolean) {
  document.documentElement.classList.toggle("dark", isDark);
  document.documentElement.classList.toggle("light", !isDark);
  document.documentElement.style.colorScheme = isDark ? "dark" : "light";
}

type ThemeState = {
  isDark: boolean;
  isHydrated: boolean;
  hydrate: () => void;
  toggleTheme: () => void;
};

export const useThemeStore = create<ThemeState>((set, get) => ({
  isDark: false,
  isHydrated: false,
  hydrate: () => {
    if (get().isHydrated) return;
    const savedTheme = window.localStorage.getItem(THEME_KEY);
    const isDark = savedTheme
      ? savedTheme === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;

    applyTheme(isDark);
    set({ isDark, isHydrated: true });
  },
  toggleTheme: () => {
    const isDark = !get().isDark;
    window.localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
    applyTheme(isDark);
    set({ isDark });
  },
}));
