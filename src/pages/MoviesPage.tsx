import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Search, Film, Star, ArrowLeft, BookOpen } from "lucide-react";
import { Input } from "@/components/ui/input";
import { fetchMovies, type Movie } from "@/lib/moviesApi";

const GENRES = ["All", "Action", "Comedy", "Drama", "Sci-Fi", "Thriller", "Romance", "Animation", "Horror", "Adventure"];

const MovieCard = ({ movie }: { movie: Movie }) => (
  <Link
    to={`/movies/${movie.id}`}
    className="group block bg-card border border-border rounded-xl overflow-hidden shadow-card hover:shadow-elegant hover:border-primary/40 transition-all"
  >
    <div className="aspect-[2/3] overflow-hidden bg-secondary">
      <img
        src={movie.medium_cover_image}
        alt={movie.title}
        loading="lazy"
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
      />
    </div>
    <div className="p-3">
      <h3 className="font-display text-sm font-semibold text-foreground line-clamp-1">{movie.title}</h3>
      <div className="flex items-center justify-between mt-1.5 text-xs text-muted-foreground">
        <span>{movie.year}</span>
        {movie.rating > 0 ? (
          <span className="flex items-center gap-1">
            <Star className="w-3 h-3 fill-primary text-primary" />
            {movie.rating.toFixed(1)}
          </span>
        ) : null}
      </div>
    </div>
  </Link>
);

const MovieRow = ({ title, movies, isLoading }: { title: string; movies?: Movie[]; isLoading: boolean }) => (
  <section className="mb-8">
    <h2 className="font-display text-lg sm:text-xl font-bold text-foreground mb-3">{title}</h2>
    {isLoading ? (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="aspect-[2/3] rounded-xl bg-secondary animate-pulse" />
        ))}
      </div>
    ) : movies && movies.length > 0 ? (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {movies.map((m) => (
          <MovieCard key={m.id} movie={m} />
        ))}
      </div>
    ) : (
      <p className="text-sm text-muted-foreground">No movies found.</p>
    )}
  </section>
);

const MoviesPage = () => {
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState("All");
  const [submittedQuery, setSubmittedQuery] = useState("");

  const { data: trending, isLoading: trendingLoading } = useQuery({
    queryKey: ["movies", "trending", genre],
    queryFn: () => fetchMovies({ sort_by: "download_count", genre: genre === "All" ? undefined : genre, limit: 12 }),
  });

  const { data: topRated, isLoading: topLoading } = useQuery({
    queryKey: ["movies", "top", genre],
    queryFn: () => fetchMovies({ sort_by: "rating", genre: genre === "All" ? undefined : genre, limit: 12 }),
  });

  const { data: latest, isLoading: latestLoading } = useQuery({
    queryKey: ["movies", "latest", genre],
    queryFn: () => fetchMovies({ sort_by: "year", genre: genre === "All" ? undefined : genre, limit: 12 }),
  });

  const { data: searchResults, isLoading: searchLoading } = useQuery({
    queryKey: ["movies", "search", submittedQuery],
    queryFn: () => fetchMovies({ query: submittedQuery, limit: 18 }),
    enabled: !!submittedQuery,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedQuery(query.trim());
  };

  return (
    <div className="min-h-screen">
      {/* Top bar */}
      <div className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/dashboard" className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 text-sm">
              <ArrowLeft className="w-4 h-4" /> Dashboards
            </Link>
            <span className="text-border">|</span>
            <div className="flex items-center gap-2">
              <Film className="w-4 h-4 text-primary" />
              <span className="font-display font-semibold text-sm text-foreground">Movies</span>
            </div>
          </div>
          <Link
            to="/library"
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <BookOpen className="w-3.5 h-3.5" /> Library
          </Link>
        </div>
      </div>

      {/* Hero */}
      <section className="gradient-hero py-10 px-4 border-b border-border">
        <div className="max-w-6xl mx-auto text-center">
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-2 tracking-tight"
          >
            Find Your Next <span className="gradient-text">Favorite Movie</span>
          </motion.h1>
          <p className="text-muted-foreground text-sm mb-5">
            Powered by an open-source movie database — no signup required.
          </p>
          <form onSubmit={handleSearch} className="max-w-xl mx-auto relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search movies..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-10 h-11 bg-card border-border text-sm"
            />
          </form>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7">
        {/* Genre chips */}
        <div className="flex flex-wrap gap-2 mb-7">
          {GENRES.map((g) => (
            <button
              key={g}
              onClick={() => setGenre(g)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                genre === g
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary/60 text-muted-foreground hover:text-foreground"
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        {submittedQuery ? (
          <MovieRow title={`Results for "${submittedQuery}"`} movies={searchResults} isLoading={searchLoading} />
        ) : (
          <>
            <MovieRow title="🔥 Trending" movies={trending} isLoading={trendingLoading} />
            <MovieRow title="⭐ Top Rated" movies={topRated} isLoading={topLoading} />
            <MovieRow title="🆕 Latest" movies={latest} isLoading={latestLoading} />
          </>
        )}
      </div>
    </div>
  );
};

export default MoviesPage;
