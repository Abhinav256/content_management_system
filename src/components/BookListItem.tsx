import { Book } from "@/lib/googleBooks";
import { Heart } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useIsFavorite, useToggleFavorite } from "@/hooks/useFavorites";
import { useLogActivity } from "@/hooks/useActivityLog";
import { useNavigate } from "react-router-dom";

interface BookListItemProps {
  book: Book;
  index?: number;
}

const BookListItem = ({ book, index = 0 }: BookListItemProps) => {
  const { user } = useAuth();
  const isFavorite = useIsFavorite(book.key);
  const toggleFavorite = useToggleFavorite();
  const logActivity = useLogActivity();
  const navigate = useNavigate();
  const coverUrl = book.cover_url || null;

  const handleClick = () => {
    logActivity.mutate({ action_type: "view", book_key: book.key });
    navigate(`/book/${book.key}`);
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) return;
    toggleFavorite.mutate({ book, isFavorite });
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.03 }}
      onClick={handleClick}
      className="flex items-center gap-4 p-3 rounded-xl bg-card border border-border hover:shadow-glow transition-all cursor-pointer group"
    >
      <div className="w-12 h-16 rounded-lg overflow-hidden bg-secondary flex-shrink-0">
        {coverUrl ? (
          <img src={coverUrl} alt={book.title} className="w-full h-full object-cover" loading="lazy" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
            📖
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="font-display text-sm font-semibold text-foreground truncate">{book.title}</h3>
        {book.author_name?.[0] && (
          <p className="text-xs text-muted-foreground truncate">{book.author_name[0]}</p>
        )}
        {book.first_publish_year && (
          <p className="text-xs text-muted-foreground">{book.first_publish_year}</p>
        )}
      </div>
      {user && (
        <button
          onClick={handleFavorite}
          className="w-8 h-8 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-secondary"
        >
          <Heart className={`w-4 h-4 ${isFavorite ? "fill-destructive text-destructive" : "text-muted-foreground"}`} />
        </button>
      )}
    </motion.div>
  );
};

export default BookListItem;
