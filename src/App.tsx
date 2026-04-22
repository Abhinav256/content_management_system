import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { AccessibilityProvider } from "@/contexts/AccessibilityContext";
import { LayoutProvider } from "@/contexts/LayoutContext";
import Navbar from "@/components/Navbar";
import ChatBot from "@/components/ChatBot";
import AccessibilityPanel from "@/components/AccessibilityPanel";
import SEOHead from "@/components/SEOHead";
import Index from "./pages/Index";
import ChooseDashboardPage from "./pages/ChooseDashboardPage";
import MoviesPage from "./pages/MoviesPage";
import MovieDetailPage from "./pages/MovieDetailPage";
import FavoritesPage from "./pages/FavoritesPage";
import ProfilePage from "./pages/ProfilePage";
import AuthPage from "./pages/AuthPage";
import SearchPage from "./pages/SearchPage";
import BookDetailPage from "./pages/BookDetailPage";
import MyReadingPage from "./pages/MyReadingPage";
import ReaderPage from "./pages/ReaderPage";
import TranslatorPage from "./pages/TranslatorPage";
import NotFound from "./pages/NotFound";
import { useState } from "react";
import { useLocation } from "react-router-dom";

const queryClient = new QueryClient();

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  if (!user) return <Navigate to="/auth" replace />;
  return <>{children}</>;
};

const AppLayout = () => {
  const [chatOpen, setChatOpen] = useState(false);
  const { user } = useAuth();
  const location = useLocation();

  // Hide library navbar/chatbot on the dashboard chooser and movies section
  const isMoviesArea =
    location.pathname === "/dashboard" ||
    location.pathname.startsWith("/movies");
  const showLibraryChrome = !!user && !isMoviesArea;

  return (
    <>
      <SEOHead />
      {showLibraryChrome && <Navbar onChatOpen={() => setChatOpen(true)} />}
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        {/* Post-login chooser */}
        <Route path="/" element={<ProtectedRoute><Navigate to="/dashboard" replace /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><ChooseDashboardPage /></ProtectedRoute>} />

        {/* Library */}
        <Route path="/library" element={<ProtectedRoute><Index /></ProtectedRoute>} />
        <Route path="/search" element={<ProtectedRoute><SearchPage /></ProtectedRoute>} />
        <Route path="/book/:workId" element={<ProtectedRoute><BookDetailPage /></ProtectedRoute>} />
        <Route path="/my-reading" element={<ProtectedRoute><MyReadingPage /></ProtectedRoute>} />
        <Route path="/read/:workId" element={<ProtectedRoute><ReaderPage /></ProtectedRoute>} />
        <Route path="/favorites" element={<ProtectedRoute><FavoritesPage /></ProtectedRoute>} />
        <Route path="/translator" element={<ProtectedRoute><TranslatorPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

        {/* Movies */}
        <Route path="/movies" element={<ProtectedRoute><MoviesPage /></ProtectedRoute>} />
        <Route path="/movies/:movieId" element={<ProtectedRoute><MovieDetailPage /></ProtectedRoute>} />

        <Route path="*" element={<NotFound />} />
      </Routes>
      {showLibraryChrome && <ChatBot isOpen={chatOpen} onClose={() => setChatOpen(false)} />}
      {showLibraryChrome && <AccessibilityPanel />}
    </>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AccessibilityProvider>
        <AuthProvider>
          <LayoutProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <BrowserRouter>
                <AppLayout />
              </BrowserRouter>
            </TooltipProvider>
          </LayoutProvider>
        </AuthProvider>
      </AccessibilityProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
