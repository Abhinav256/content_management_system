import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useSearchBooks } from "@/hooks/useBooks";
import { useLogActivity } from "@/hooks/useActivityLog";
import BookCard from "@/components/BookCard";
import { motion } from "framer-motion";

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const { data: results, isLoading } = useSearchBooks(debouncedQuery);
  const logActivity = useLogActivity();

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
      if (query.length > 2) {
        setSearchParams({ q: query });
        logActivity.mutate({ action_type: "search", search_query: query });
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [query]);

  const showResults = debouncedQuery.length > 2 && (results || isLoading);

  return (
    <div className="min-h-screen max-w-6xl mx-auto px-4 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className={`flex flex-col items-center transition-all duration-500 ${showResults ? "pt-6 pb-5" : "pt-[22vh] pb-8"}`}
      >
        <h1 className="font-display text-2xl font-bold text-foreground mb-4">Search Books</h1>
        <div className="relative w-full max-w-xl">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search books, authors, genres..."
            className="pl-10 h-11 rounded-lg bg-card border-border text-foreground placeholder:text-muted-foreground text-sm"
            autoFocus
          />
        </div>
      </motion.div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i}>
              <div className="aspect-[2/3] bg-secondary rounded-lg animate-pulse" />
              <div className="h-3 bg-secondary rounded mt-2 animate-pulse" />
            </div>
          ))}
        </div>
      ) : results && results.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 pb-8">
          {results.map((book, i) => (
            <BookCard key={book.key} book={book} index={i} />
          ))}
        </div>
      ) : debouncedQuery.length > 2 ? (
        <div className="text-center py-16">
          <Search className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">No books found for "{debouncedQuery}"</p>
        </div>
      ) : null}
    </div>
  );
};

export default SearchPage;
