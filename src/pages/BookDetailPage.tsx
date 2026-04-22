import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getBookDetails, getBookDescription, searchBooks, getGoogleBooksEmbedUrl, Book } from "@/lib/googleBooks";
import { motion } from "framer-motion";
import { ArrowLeft, Heart, BookOpen, Tag, Volume2, Globe, Clock, Users, Calendar, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useToggleFavorite, useFavorites } from "@/hooks/useFavorites";
import BookRow from "@/components/BookRow";
import { useAccessibility } from "@/contexts/AccessibilityContext";
import { useState, useEffect, useRef } from "react";
import { useTrackReadingTime } from "@/hooks/useReadingTime";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
  { code: "hi", label: "Hindi" },
  { code: "ar", label: "Arabic" },
  { code: "zh", label: "Chinese" },
  { code: "ja", label: "Japanese" },
  { code: "pt", label: "Portuguese" },
  { code: "ru", label: "Russian" },
  { code: "ko", label: "Korean" },
  { code: "it", label: "Italian" },
  { code: "tr", label: "Turkish" },
  { code: "ta", label: "Tamil" },
  { code: "te", label: "Telugu" },
];

const BookDetailPage = () => {
  const { workId } = useParams<{ workId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: favorites } = useFavorites();
  const toggleFavorite = useToggleFavorite();
  const { speakText } = useAccessibility();
  const [descLang, setDescLang] = useState("en");
  const [translatedDesc, setTranslatedDesc] = useState<string | null>(null);
  const [translating, setTranslating] = useState(false);
  const { totalElapsed } = useTrackReadingTime(workId);

  const { data: details, isLoading } = useQuery({
    queryKey: ["book-detail", workId],
    queryFn: () => getBookDetails(workId || ""),
    enabled: !!workId,
  });

  const firstSubject = details?.subjects?.[0];
  const { data: related } = useQuery({
    queryKey: ["related-books", firstSubject],
    queryFn: () => searchBooks(firstSubject || "", 10),
    enabled: !!firstSubject,
    staleTime: 1000 * 60 * 30,
  });

  const isFavorite = favorites?.some((f) => f.book_key === workId) ?? false;
  const coverUrl = details?.cover_url || null;
  const description = getBookDescription(details?.description);
  const displayDescription = translatedDesc && descLang !== "en" ? translatedDesc : description;

  useEffect(() => {
    if (descLang === "en") {
      setTranslatedDesc(null);
      return;
    }
    const translateDesc = async () => {
      setTranslating(true);
      try {
        const res = await fetch(
          `https://api.mymemory.translated.net/get?q=${encodeURIComponent(description.slice(0, 500))}&langpair=en|${descLang}`
        );
        const data = await res.json();
        setTranslatedDesc(data.responseData?.translatedText || description);
      } catch {
        setTranslatedDesc(description);
      } finally {
        setTranslating(false);
      }
    };
    translateDesc();
  }, [descLang, description]);

  const handleFavorite = () => {
    if (!user || !details) return;
    const book: Book = {
      key: workId!,
      title: details.title,
      author_name: details.authors,
      cover_url: details.cover_url,
    };
    toggleFavorite.mutate({ book, isFavorite });
  };

  const formatElapsed = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return m > 0 ? `${m}m ${sec}s` : `${sec}s`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!details) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">Book not found</p>
        <Button onClick={() => navigate("/")} variant="outline" size="sm">Go Home</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="gradient-hero border-b border-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-secondary/60 text-[11px] font-medium text-muted-foreground border border-border">
              <Clock className="w-3 h-3 text-primary" />
              {formatElapsed(totalElapsed)}
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row gap-6"
          >
            <div className="flex-shrink-0 mx-auto md:mx-0">
              <div className="w-48 md:w-52 rounded-lg overflow-hidden shadow-card border border-border">
                {coverUrl ? (
                  <img src={coverUrl} alt={details.title} className="w-full aspect-[2/3] object-cover" />
                ) : (
                  <div className="w-full aspect-[2/3] bg-secondary flex items-center justify-center">
                    <BookOpen className="w-12 h-12 text-muted-foreground" />
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1 space-y-4">
              <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground tracking-tight">
                {details.title}
              </h1>

              {/* Meta info */}
              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                {details.authors && (
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    {details.authors.join(", ")}
                  </span>
                )}
                {details.publishedDate && (
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {details.publishedDate}
                  </span>
                )}
                {details.pageCount && (
                  <span className="flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5" />
                    {details.pageCount} pages
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  className="gap-1.5 rounded-md gradient-primary text-primary-foreground font-medium text-xs"
                  onClick={() => navigate(`/read/${workId}`)}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Read Book
                </Button>
                {user && (
                  <Button
                    onClick={handleFavorite}
                    variant="outline"
                    size="sm"
                    className={`gap-1.5 rounded-md text-xs ${isFavorite ? "border-destructive text-destructive" : ""}`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${isFavorite ? "fill-destructive" : ""}`} />
                    {isFavorite ? "Favorited" : "Favorite"}
                  </Button>
                )}
              </div>

              <div className="bg-card rounded-lg p-4 border border-border space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-sm font-semibold text-foreground">Description</h2>
                  <div className="flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-muted-foreground" />
                    <select
                      value={descLang}
                      onChange={(e) => setDescLang(e.target.value)}
                      className="bg-secondary text-secondary-foreground text-[11px] rounded-md px-1.5 py-1 border border-border outline-none focus:ring-1 focus:ring-primary"
                    >
                      {LANGUAGES.map((l) => (
                        <option key={l.code} value={l.code}>{l.label}</option>
                      ))}
                    </select>
                    <button
                      onClick={() => speakText(displayDescription)}
                      className="text-muted-foreground hover:text-primary transition-colors"
                      aria-label="Read aloud"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                {translating ? (
                  <div className="flex items-center gap-2 text-muted-foreground text-xs">
                    <div className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    Translating...
                  </div>
                ) : (
                  <p className="text-muted-foreground text-xs leading-relaxed whitespace-pre-line">
                    {displayDescription.length > 800 ? displayDescription.slice(0, 800) + "..." : displayDescription}
                  </p>
                )}
              </div>

              {details.subjects && details.subjects.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-xs font-medium text-foreground">Subjects</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {details.subjects.slice(0, 10).map((s) => (
                      <span key={s} className="px-2 py-0.5 rounded-md bg-secondary text-secondary-foreground text-[11px]">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {related && related.length > 0 && (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
          <BookRow title="Related Books" books={related} />
        </div>
      )}
    </div>
  );
};

export default BookDetailPage;
