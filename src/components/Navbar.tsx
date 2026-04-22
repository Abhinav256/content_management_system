import { Link, useLocation } from "react-router-dom";
import { BookOpen, Heart, User, MessageCircle, LogOut, Menu, X, Search, Languages, Clock } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme, ThemeName } from "@/contexts/ThemeContext";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const themes: { name: ThemeName; label: string; color: string }[] = [
  { name: "ivory", label: "Ivory", color: "hsl(40 33% 96%)" },
  { name: "charcoal", label: "Charcoal", color: "hsl(0 0% 18%)" },
  { name: "midnight", label: "Midnight", color: "hsl(230 30% 14%)" },
  { name: "amber", label: "Amber", color: "hsl(25 85% 48%)" },
  { name: "lavender", label: "Lavender", color: "hsl(265 70% 55%)" },
  { name: "sage", label: "Sage", color: "hsl(155 55% 38%)" },
  { name: "slate", label: "Slate", color: "hsl(220 15% 16%)" },
];

const Navbar = ({ onChatOpen }: { onChatOpen: () => void }) => {
  const { user, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const [showThemes, setShowThemes] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { to: "/library", icon: BookOpen, label: "Home" },
    { to: "/search", icon: Search, label: "Search" },
    { to: "/my-reading", icon: Clock, label: "My Reading" },
    { to: "/favorites", icon: Heart, label: "Favorites" },
    { to: "/translator", icon: Languages, label: "Translate" },
    { to: "/profile", icon: User, label: "Profile" },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-card/80 backdrop-blur-md border-b border-border" role="navigation" aria-label="Main navigation">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md gradient-primary flex items-center justify-center">
            <BookOpen className="w-3.5 h-3.5 text-primary-foreground" />
          </div>
          <span className="font-display text-lg font-bold text-foreground tracking-tight">PageVault</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-0.5">
          {navItems.map(({ to, icon: Icon, label }) => (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[13px] font-medium transition-colors ${
                location.pathname === to
                  ? "text-primary bg-primary/8"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
              }`}
              aria-current={location.pathname === to ? "page" : undefined}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </Link>
          ))}

          <button
            onClick={onChatOpen}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[13px] font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors"
            aria-label="Open AI chatbot"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            Chatbot
          </button>

          {/* Theme selector */}
          <div className="relative ml-1">
            <button
              onClick={() => setShowThemes(!showThemes)}
              className="flex items-center gap-1.5 px-2 py-1.5 rounded-md text-[13px] font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors"
              aria-label="Change theme"
            >
              <div className="w-4 h-4 rounded-full border-2 border-border" style={{ background: themes.find(t => t.name === theme)?.color }} />
            </button>
            <AnimatePresence>
              {showThemes && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="absolute right-0 top-full mt-1.5 bg-card rounded-lg p-1.5 min-w-[140px] shadow-card border border-border"
                >
                  {themes.map((t) => (
                    <button
                      key={t.name}
                      onClick={() => { setTheme(t.name); setShowThemes(false); }}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[13px] transition-colors ${
                        theme === t.name ? "text-primary bg-primary/8" : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
                      }`}
                    >
                      <div className="w-3.5 h-3.5 rounded-full border border-border" style={{ background: t.color }} />
                      {t.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {user && (
            <button
              onClick={signOut}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[13px] font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/8 transition-colors ml-0.5"
              aria-label="Sign out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden text-foreground" aria-label="Toggle menu">
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden bg-card border-t border-border overflow-hidden"
          >
            <div className="p-3 space-y-0.5">
              {navItems.map(({ to, icon: Icon, label }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium ${
                    location.pathname === to ? "text-primary bg-primary/8" : "text-muted-foreground"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              ))}
              <button
                onClick={() => { onChatOpen(); setMobileOpen(false); }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-muted-foreground"
              >
                <MessageCircle className="w-4 h-4" />
                Chatbot
              </button>
              <div className="flex flex-wrap gap-1.5 pt-2 px-1">
                {themes.map((t) => (
                  <button
                    key={t.name}
                    onClick={() => setTheme(t.name)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                      theme === t.name ? "text-primary bg-primary/8 ring-1 ring-primary/20" : "text-muted-foreground bg-secondary/60"
                    }`}
                  >
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: t.color }} />
                    {t.label}
                  </button>
                ))}
              </div>
              {user && (
                <button onClick={signOut} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-destructive">
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
