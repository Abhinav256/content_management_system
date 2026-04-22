import { useTopReadBooks } from "@/hooks/useReadingTime";
import { useQuery } from "@tanstack/react-query";
import { getBookDetails } from "@/lib/googleBooks";
import { motion } from "framer-motion";
import { ArrowLeft, Clock, BookOpen } from "lucide-react";
import { useNavigate } from "react-router-dom";

const formatTime = (seconds: number) => {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins}m ${seconds % 60}s`;
  const hrs = Math.floor(mins / 60);
  return `${hrs}h ${mins % 60}m`;
};

const MyReadingPage = () => {
  const { data: topBooks, isLoading } = useTopReadBooks();
  const navigate = useNavigate();

  // Filter out old Open Library IDs
  const validBooks = (topBooks || []).filter(
    (b) => !b.bookKey.startsWith("/works/") && !b.bookKey.startsWith("OL")
  );

  const { data: bookDetails } = useQuery({
    queryKey: ["my-reading-details", validBooks.map((b) => b.bookKey).join(",")],
    queryFn: async () => {
      const results = await Promise.all(
        validBooks.map(async (b) => {
          try {
            const details = await getBookDetails(b.bookKey);
            return { ...b, details };
          } catch {
            return { ...b, details: null };
          }
        })
      );
      return results.filter((r) => r.details);
    },
    enabled: validBooks.length > 0,
    staleTime: 1000 * 60 * 10,
  });

  const totalTime = validBooks.reduce((sum, b) => sum + b.totalSeconds, 0);

  return (
    <div className="min-h-screen max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors text-sm mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <Clock className="w-5 h-5 text-primary" />
            <h1 className="font-display text-2xl font-bold text-foreground">My Reading</h1>
          </div>
          {totalTime > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-sm font-semibold">
              <Clock className="w-4 h-4" />
              Total: {formatTime(totalTime)}
            </div>
          )}
        </div>
      </motion.div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 bg-secondary rounded-xl animate-pulse" />
          ))}
        </div>
      ) : bookDetails && bookDetails.length > 0 ? (
        <div className="space-y-2">
          {bookDetails.map((item, i) => (
            <motion.div
              key={item.bookKey}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              onClick={() => navigate(`/book/${item.bookKey}`)}
              className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border hover:shadow-glow transition-all cursor-pointer group"
            >
              <div className="w-14 h-20 rounded-lg overflow-hidden bg-secondary flex-shrink-0">
                {item.details?.cover_url ? (
                  <img
                    src={item.details.cover_url}
                    alt={item.details.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                    <BookOpen className="w-5 h-5" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-display text-sm font-semibold text-foreground truncate">
                  {item.details?.title}
                </h3>
                {item.details?.authors && (
                  <p className="text-xs text-muted-foreground truncate mt-0.5">
                    {item.details.authors.join(", ")}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-secondary/60 text-[12px] font-medium text-muted-foreground border border-border flex-shrink-0">
                <Clock className="w-3 h-3 text-primary" />
                {formatTime(item.totalSeconds)}
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <BookOpen className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">No reading history yet</p>
          <p className="text-muted-foreground text-[11px] mt-1">
            Start reading books to track your time here!
          </p>
        </div>
      )}
    </div>
  );
};

export default MyReadingPage;
