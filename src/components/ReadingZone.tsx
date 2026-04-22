import { useTopReadBooks } from "@/hooks/useReadingTime";
import { useQuery } from "@tanstack/react-query";
import { getBookDetails } from "@/lib/googleBooks";
import { motion } from "framer-motion";
import { Clock, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";

const formatTime = (seconds: number) => {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  return `${hrs}h ${mins % 60}m`;
};

const ReadingZone = () => {
  const { data: topBooks } = useTopReadBooks();
  const navigate = useNavigate();

  // Filter out old Open Library IDs that won't work with Google Books
  const topKeys = (topBooks?.slice(0, 5) || []).filter(
    (b) => !b.bookKey.startsWith("/works/") && !b.bookKey.startsWith("OL")
  );
  const { data: bookDetails } = useQuery({
    queryKey: ["reading-zone-details", topKeys.map((b) => b.bookKey).join(",")],
    queryFn: async () => {
      const results = await Promise.all(
        topKeys.map(async (b) => {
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
    enabled: topKeys.length > 0,
    staleTime: 1000 * 60 * 10,
  });

  if (!bookDetails || bookDetails.length === 0) return null;

  return (
    <div className="mb-8">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-2 mb-4"
      >
        <div className="w-7 h-7 rounded-md gradient-primary flex items-center justify-center">
          <TrendingUp className="w-3.5 h-3.5 text-primary-foreground" />
        </div>
        <h2 className="font-display text-lg font-bold text-foreground">Your Reading Zone</h2>
      </motion.div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {bookDetails.map((item, i) => {
          const coverUrl = item.details?.cover_url || null;

          return (
            <motion.div
              key={item.bookKey}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              onClick={() => navigate(`/book/${item.bookKey}`)}
              className="group cursor-pointer"
            >
              <div className="aspect-[2/3] rounded-lg overflow-hidden shadow-card border border-border bg-card relative">
                {coverUrl ? (
                  <img
                    src={coverUrl}
                    alt={item.details?.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-secondary">
                    <span className="text-muted-foreground text-xs text-center px-2">{item.details?.title}</span>
                  </div>
                )}
                <div className="absolute bottom-1.5 left-1.5 right-1.5 flex items-center gap-1 px-2 py-1 rounded-md bg-card/85 backdrop-blur-sm text-[10px] font-medium text-foreground border border-border">
                  <Clock className="w-2.5 h-2.5 text-primary" />
                  {formatTime(item.totalSeconds)}
                </div>
              </div>
              <p className="font-display text-xs font-semibold text-foreground mt-1.5 line-clamp-2 leading-tight">
                {item.details?.title}
              </p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default ReadingZone;
