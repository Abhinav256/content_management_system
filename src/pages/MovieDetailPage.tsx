import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Star, Clock, Calendar, Film } from "lucide-react";
import { motion } from "framer-motion";
import { fetchMovieDetails, fetchSuggestions } from "@/lib/moviesApi";

const MovieDetailPage = () => {
  const { movieId } = useParams<{ movieId: string }>();
  const id = Number(movieId);

  const { data: movie, isLoading } = useQuery({
    queryKey: ["movie", id],
    queryFn: () => fetchMovieDetails(id),
    enabled: !!id,
  });

  const { data: suggestions } = useQuery({
    queryKey: ["movie", id, "suggestions"],
    queryFn: () => fetchSuggestions(id),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3">
        <p className="text-muted-foreground">Movie not found.</p>
        <Link to="/movies" className="text-primary text-sm">Back to movies</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Backdrop */}
      <div className="relative h-64 sm:h-80 overflow-hidden">
        <img
          src={movie.background_image_original || movie.background_image}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/40" />
        <Link
          to="/movies"
          className="absolute top-4 left-4 z-10 flex items-center gap-1.5 text-sm bg-card/80 backdrop-blur-sm border border-border rounded-lg px-3 py-1.5 text-foreground hover:bg-card"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 -mt-32 relative">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-6"
        >
          <img
            src={movie.large_cover_image || movie.medium_cover_image}
            alt={movie.title}
            className="w-40 sm:w-full rounded-xl shadow-elegant border border-border"
          />
          <div className="pt-2">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground mb-2">{movie.title}</h1>
            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mb-3">
              {movie.rating > 0 && (
                <span className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-primary text-primary" />
                  {movie.rating.toFixed(1)}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" /> {movie.year}
              </span>
              {movie.runtime > 0 && (
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" /> {movie.runtime} min
                </span>
              )}
              {movie.language && <span className="uppercase">{movie.language}</span>}
            </div>
            <div className="flex flex-wrap gap-1.5 mb-4">
              {movie.genres?.map((g) => (
                <span key={g} className="px-2 py-0.5 rounded-full bg-secondary text-xs text-foreground">
                  {g}
                </span>
              ))}
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed mb-5">
              {movie.description_full || movie.summary || "No description available."}
            </p>

            {movie.yt_trailer_code && (
              <a
                href={`https://www.youtube.com/watch?v=${movie.yt_trailer_code}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 gradient-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium"
              >
                <Film className="w-4 h-4" /> Watch Trailer
              </a>
            )}
          </div>
        </motion.div>

        {/* Suggestions */}
        {suggestions && suggestions.length > 0 && (
          <section className="mt-10 mb-10">
            <h2 className="font-display text-xl font-bold text-foreground mb-3">You might also like</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {suggestions.slice(0, 8).map((s) => (
                <Link
                  key={s.id}
                  to={`/movies/${s.id}`}
                  className="group block bg-card border border-border rounded-xl overflow-hidden hover:border-primary/40"
                >
                  <div className="aspect-[2/3] overflow-hidden">
                    <img
                      src={s.medium_cover_image}
                      alt={s.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <div className="p-2.5">
                    <h3 className="font-display text-xs font-semibold text-foreground line-clamp-1">{s.title}</h3>
                    <div className="flex items-center justify-between mt-1 text-[11px] text-muted-foreground">
                      <span>{s.year}</span>
                      {s.rating > 0 ? (
                        <span className="flex items-center gap-0.5">
                          <Star className="w-2.5 h-2.5 fill-primary text-primary" />
                          {s.rating.toFixed(1)}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default MovieDetailPage;
