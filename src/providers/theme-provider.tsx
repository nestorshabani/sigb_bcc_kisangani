"use client";

import { createContext, useContext, useEffect, useState } from "react";

type Theme = "dark" | "light" | "system";

type ThemeProviderProps = {
  children: React.ReactNode;
  attribute?: "class" | "data-theme";
  defaultTheme?: Theme;
  enableSystem?: boolean;
  disableTransitionOnChange?: boolean;
  storageKey?: string;
};

type ThemeProviderState = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
};

const initialState: ThemeProviderState = {
  theme: "system",
  setTheme: () => null,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

export function ThemeProvider({
  children,
  attribute = "class",
  defaultTheme = "system",
  enableSystem = true,
  disableTransitionOnChange = false,
  storageKey = "sgb-bcc-theme",
  ...props
}: ThemeProviderProps) {
  // Initialisation optimisée sans useEffect
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === "undefined") return defaultTheme;
    return (localStorage.getItem(storageKey) as Theme) || defaultTheme;
  });

  // Effet uniquement pour la synchronisation DOM
  useEffect(() => {
    const root = window.document.documentElement;

    // Gestion des transitions
    if (disableTransitionOnChange) {
      const css = document.createElement("style");
      css.appendChild(
        document.createTextNode(
          `* {
             -webkit-transition: none !important;
             -moz-transition: none !important;
             -o-transition: none !important;
             -ms-transition: none !important;
             transition: none !important;
          }`
        )
      );
      document.head.appendChild(css);

      setTimeout(() => {
        document.head.removeChild(css);
      }, 1);
    }

    root.classList.remove("light", "dark");

    if (attribute === "data-theme") {
      root.removeAttribute("data-theme");
    }

    // Détermination du thème actuel
    let currentTheme = theme;

    if (enableSystem && theme === "system") {
      currentTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    }

    // Application du thème
    if (attribute === "class") {
      root.classList.add(currentTheme);
    } else if (attribute === "data-theme") {
      root.setAttribute("data-theme", currentTheme);
    }

    // Attribut data-mode pour compatibilité
    root.setAttribute("data-mode", currentTheme);
  }, [theme, attribute, enableSystem, disableTransitionOnChange]);

  // Fonction setTheme optimisée
  const updateTheme = (newTheme: Theme) => {
    setTheme(newTheme);
    localStorage.setItem(storageKey, newTheme);
  };

  const value = {
    theme,
    setTheme: updateTheme,
  };

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext);

  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider");

  return context;
};
