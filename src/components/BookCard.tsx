import { Book } from "@/lib/googleBooks";
import { Heart } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useIsFavorite, useToggleFavorite } from "@/hooks/useFavorites";
import { useLogActivity } from "@/hooks/useActivityLog";
import { useNavigate } from "react-router-dom";

interface BookCardProps {
  book: Book;
  index?: number;
}

const BookCard = ({ book, index = 0 }: BookCardProps) => {
  const { user } = useAuth();
  const isFavorite = useIsFavorite(book.key);
  const toggleFavorite = useToggleFavorite();
  const logActivity = useLogActivity();
  const navigate = useNavigate();
  const coverUrl = book.cover_url || null;

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    logActivity.mutate({ action_type: "view", book_key: book.key });
    navigate(`/book/${book.key}`);
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return;
    toggleFavorite.mutate({ book, isFavorite });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.04 }}
      onClick={handleClick}
      className="group relative rounded-lg overflow-hidden shadow-card hover:shadow-glow transition-all duration-300 cursor-pointer bg-card border border-border"
    >
      <div className="aspect-[2/3] bg-secondary relative overflow-hidden">
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={book.title}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground p-3">
            <span className="font-display text-sm text-center leading-tight">{book.title}</span>
          </div>
        )}
        {user && (
          <button
            onClick={handleFavorite}
            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-card/80 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:scale-110 border border-border"
          >
            <Heart
              className={`w-3.5 h-3.5 transition-colors ${isFavorite ? "fill-destructive text-destructive" : "text-foreground"}`}
            />
          </button>
        )}
      </div>
      <div className="p-2.5">
        <h3 className="font-display text-xs font-semibold text-foreground line-clamp-2 leading-snug">
          {book.title}
        </h3>
        {book.author_name?.[0] && (
          <p className="text-[11px] text-muted-foreground mt-0.5 truncate">{book.author_name[0]}</p>
        )}
        {book.first_publish_year && (
          <p className="text-[11px] text-muted-foreground">{book.first_publish_year}</p>
        )}
      </div>
    </motion.div>
  );
};

export default BookCard;
