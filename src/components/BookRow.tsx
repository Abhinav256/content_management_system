import { Book } from "@/lib/googleBooks";
import BookCard from "@/components/BookCard";
import BookListItem from "@/components/BookListItem";
import { useLayout } from "@/contexts/LayoutContext";
import { motion } from "framer-motion";
import { LayoutGrid, List } from "lucide-react";

interface BookRowProps {
  title: string;
  books: Book[];
  isLoading?: boolean;
  showLayoutToggle?: boolean;
}

const BookRow = ({ title, books, isLoading, showLayoutToggle = false }: BookRowProps) => {
  const { layout, setLayout } = useLayout();

  if (isLoading) {
    return (
      <div className="mb-8">
        <h2 className="font-display text-lg font-bold text-foreground mb-3">{title}</h2>
        <div className="flex gap-3 overflow-x-auto pb-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex-shrink-0 w-36">
              <div className="aspect-[2/3] bg-secondary rounded-lg animate-pulse" />
              <div className="h-3 bg-secondary rounded mt-2 animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!books?.length) return null;

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-3">
        <motion.h2
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          className="font-display text-lg font-bold text-foreground"
        >
          {title}
        </motion.h2>
        {showLayoutToggle && (
          <div className="flex items-center gap-0.5 bg-secondary/60 rounded-md p-0.5">
            <button
              onClick={() => setLayout("grid")}
              className={`p-1 rounded transition-colors ${layout === "grid" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"}`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setLayout("list")}
              className={`p-1 rounded transition-colors ${layout === "list" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"}`}
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {showLayoutToggle && layout === "list" ? (
        <div className="space-y-1.5">
          {books.map((book, i) => (
            <BookListItem key={book.key} book={book} index={i} />
          ))}
        </div>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-3 scrollbar-hide">
          {books.map((book, i) => (
            <div key={book.key} className="flex-shrink-0 w-36">
              <BookCard book={book} index={i} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BookRow;
