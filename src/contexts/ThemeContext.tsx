import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export type ThemeName = "ivory" | "charcoal" | "midnight" | "amber" | "lavender" | "sage" | "slate";

interface ThemeContextType {
  theme: ThemeName;
  setTheme: (theme: ThemeName) => void;
}

const ThemeContext = createContext<ThemeContextType>({ theme: "ivory", setTheme: () => {} });

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setThemeState] = useState<ThemeName>(() => {
    const saved = localStorage.getItem("app-theme") as ThemeName;
    if (saved && ["ivory", "charcoal", "midnight", "amber", "lavender", "sage", "slate"].includes(saved)) return saved;
    const hour = new Date().getHours();
    return hour >= 19 || hour < 7 ? "charcoal" : "ivory";
  });

  const setTheme = (t: ThemeName) => {
    setThemeState(t);
    localStorage.setItem("app-theme", t);
  };

  useEffect(() => {
    document.documentElement.className = theme === "ivory" ? "" : theme;
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
