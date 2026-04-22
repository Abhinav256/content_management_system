import { useFavorites } from "@/hooks/useFavorites";
import BookCard from "@/components/BookCard";
import { Heart } from "lucide-react";
import { motion } from "framer-motion";
import { Book } from "@/lib/googleBooks";

const FavoritesPage = () => {
  const { data: favorites, isLoading } = useFavorites();

  const favBooks: Book[] = (favorites || []).map((f) => ({
    key: f.book_key,
    title: f.book_title,
    author_name: f.book_author ? [f.book_author] : undefined,
    cover_i: f.cover_id ? parseInt(f.cover_id) : undefined,
  }));

  return (
    <div className="min-h-screen max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-2.5 mb-6">
          <Heart className="w-5 h-5 text-destructive" />
          <h1 className="font-display text-2xl font-bold text-foreground">Your Favorites</h1>
        </div>
      </motion.div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="aspect-[2/3] bg-secondary rounded-lg animate-pulse" />
          ))}
        </div>
      ) : favBooks.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {favBooks.map((book, i) => (
            <BookCard key={book.key} book={book} index={i} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <Heart className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">No favorites yet</p>
          <p className="text-muted-foreground text-[11px] mt-1">Start exploring and save books you love!</p>
        </div>
      )}
    </div>
  );
};

export default FavoritesPage;
