const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SEARCH_BASE = "https://itunes.apple.com/search";
const LOOKUP_BASE = "https://itunes.apple.com/lookup";
const RSS_BASE = "https://itunes.apple.com/us/rss/topmovies";

const genreMap: Record<string, string> = {
  Action: "4401",
  Comedy: "4404",
  Drama: "4406",
  "Sci-Fi": "4413",
  Thriller: "4416",
  Romance: "4415",
  Animation: "4403",
  Horror: "4408",
  Adventure: "4401",
};

const jsonHeaders = {
  ...corsHeaders,
  "Content-Type": "application/json",
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchJson(url: string) {
  let lastError: unknown = null;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Lovable Movies Proxy)",
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`Movie API error: ${response.status} ${text}`);
      }

      return await response.json();
    } catch (error) {
      lastError = error;
      console.error("movies fetch error", error);
      await wait(250 * (attempt + 1));
    }
  }

  throw lastError ?? new Error("Movie API unavailable");
}

function normalizeText(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function artworkUrl(url?: string | null, size: "poster" | "backdrop" = "poster") {
  if (!url) return "https://placehold.co/600x900?text=Movie";

  const target = size === "poster" ? "600x900" : "1200x675";
  return url.replace(/\/\d+x\d+bb\.(png|jpg|jpeg)/i, `/${target}bb.$1`);
}

function splitGenres(value?: string | null) {
  if (!value) return [] as string[];
  return value
    .split(/\//g)
    .flatMap((part) => part.split(/,|&/g))
    .map((part) => part.trim())
    .filter(Boolean);
}

function parseYear(value?: string | null) {
  if (!value) return new Date().getFullYear();
  const match = value.match(/\d{4}/);
  return match ? Number(match[0]) : new Date().getFullYear();
}

function queryScore(title: string, query: string) {
  const safeTitle = normalizeText(title);
  const safeQuery = normalizeText(query);

  if (!safeTitle || !safeQuery) return 0;
  if (safeTitle === safeQuery) return 100;
  if (safeTitle.startsWith(safeQuery)) return 80;
  if (safeTitle.includes(safeQuery)) return 60;

  const tokens = safeQuery.split(" ").filter((token) => token.length > 1);
  const matched = tokens.filter((token) => safeTitle.includes(token)).length;
  return matched * 10;
}

function normalizeSearchMovie(item: Record<string, unknown>) {
  const trackId = Number(item.trackId ?? 0);
  const poster = artworkUrl(String(item.artworkUrl100 ?? ""), "poster");
  const backdrop = artworkUrl(String(item.artworkUrl100 ?? ""), "backdrop");

  return {
    id: trackId,
    title: String(item.trackName ?? item.collectionName ?? "Untitled Movie"),
    year: parseYear(String(item.releaseDate ?? "")),
    rating: 0,
    runtime: Math.round(Number(item.trackTimeMillis ?? 0) / 60000),
    genres: splitGenres(String(item.primaryGenreName ?? "")),
    summary: String(item.shortDescription ?? item.longDescription ?? "No description available."),
    description_full: String(item.longDescription ?? item.shortDescription ?? "No description available."),
    language: String(item.country ?? ""),
    medium_cover_image: poster,
    large_cover_image: poster,
    background_image: backdrop,
    background_image_original: backdrop,
    yt_trailer_code: "",
    imdb_code: String(item.trackId ?? ""),
  };
}

function normalizeFeedMovie(entry: Record<string, any>) {
  const images = Array.isArray(entry["im:image"]) ? entry["im:image"] : [];
  const rawArtwork = images[images.length - 1]?.label ?? images[0]?.label ?? "";
  const poster = artworkUrl(rawArtwork, "poster");
  const backdrop = artworkUrl(rawArtwork, "backdrop");
  const genre = entry?.category?.attributes?.label ?? "Movie";
  const id = Number(entry?.id?.attributes?.["im:id"] ?? 0);

  return {
    id,
    title: String(entry?.["im:name"]?.label ?? "Untitled Movie"),
    year: parseYear(String(entry?.["im:releaseDate"]?.label ?? "")),
    rating: 0,
    runtime: 0,
    genres: splitGenres(genre),
    summary: String(entry?.summary?.label ?? "No description available."),
    description_full: String(entry?.summary?.label ?? "No description available."),
    language: "",
    medium_cover_image: poster,
    large_cover_image: poster,
    background_image: backdrop,
    background_image_original: backdrop,
    yt_trailer_code: "",
    imdb_code: String(id),
  };
}

async function fetchFeedMovies(genre: string | null, limit: number) {
  const genreId = genre ? genreMap[genre] : null;
  const endpoint = genreId
    ? `${RSS_BASE}/limit=${Math.max(limit, 25)}/genre=${genreId}/json`
    : `${RSS_BASE}/limit=${Math.max(limit, 25)}/json`;

  const data = await fetchJson(endpoint);
  const entries = Array.isArray(data?.feed?.entry) ? data.feed.entry : [];
  return entries.map(normalizeFeedMovie);
}

async function searchMovies(query: string, limit: number) {
  const url = new URL(SEARCH_BASE);
  url.searchParams.set("term", query);
  url.searchParams.set("country", "us");
  url.searchParams.set("media", "all");
  url.searchParams.set("limit", String(Math.max(limit * 3, 30)));

  const data = await fetchJson(url.toString());
  const results = Array.isArray(data?.results) ? data.results : [];

  const movies = results
    .filter((item: Record<string, unknown>) => item.kind === "feature-movie")
    .map((item: Record<string, unknown>) => ({
      raw: item,
      score: queryScore(String(item.trackName ?? item.collectionName ?? ""), query),
    }))
    .filter((item: { score: number }) => item.score > 0)
    .sort((a: { score: number }, b: { score: number }) => b.score - a.score)
    .map((item: { raw: Record<string, unknown> }) => normalizeSearchMovie(item.raw));

  if (movies.length > 0) {
    return movies.slice(0, limit);
  }

  const fallbackFeed = await fetchFeedMovies(null, limit);
  return fallbackFeed.slice(0, limit);
}

async function lookupMovie(movieId: string) {
  const url = new URL(LOOKUP_BASE);
  url.searchParams.set("id", movieId);
  url.searchParams.set("country", "us");

  const data = await fetchJson(url.toString());
  const results = Array.isArray(data?.results) ? data.results : [];
  const movie = results.find((item: Record<string, unknown>) => item.kind === "feature-movie");
  return movie ? normalizeSearchMovie(movie) : null;
}

async function relatedMovies(movieId: string) {
  const current = await lookupMovie(movieId);
  const primaryGenre = current?.genres?.[0] ?? null;
  const genreKey = Object.keys(genreMap).find((name) => primaryGenre?.toLowerCase().includes(name.toLowerCase())) ?? null;

  const genreFeed = await fetchFeedMovies(genreKey, 24);
  const filtered = genreFeed.filter((movie: { id: number }) => String(movie.id) !== movieId);

  if (filtered.length >= 12) {
    return filtered.slice(0, 12);
  }

  const fallback = await fetchFeedMovies(null, 24);
  const merged = [...filtered, ...fallback.filter((movie: { id: number }) => String(movie.id) !== movieId)];
  const deduped = merged.filter(
    (movie: { id: number }, index: number, array: { id: number }[]) =>
      array.findIndex((candidate) => candidate.id === movie.id) === index,
  );

  return deduped.slice(0, 12);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const action = url.searchParams.get("action") ?? "list";

    if (action === "list") {
      const query = url.searchParams.get("query_term")?.trim() ?? "";
      const genre = url.searchParams.get("genre");
      const sortBy = url.searchParams.get("sort_by") ?? "download_count";
      const limit = Number(url.searchParams.get("limit") ?? "20");

      if (query) {
        const movies = await searchMovies(query, limit);
        return new Response(JSON.stringify({ status: "ok", data: { movies } }), {
          headers: jsonHeaders,
        });
      }

      let movies = await fetchFeedMovies(genre, Math.max(limit + 18, 30));

      if (sortBy === "year") {
        movies = movies.sort((a: { year: number }, b: { year: number }) => b.year - a.year);
      } else if (sortBy === "rating") {
        movies = movies.slice(6).concat(movies.slice(0, 6));
      }

      return new Response(JSON.stringify({ status: "ok", data: { movies: movies.slice(0, limit) } }), {
        headers: jsonHeaders,
      });
    }

    if (action === "detail") {
      const movieId = url.searchParams.get("movie_id");
      if (!movieId) {
        return new Response(JSON.stringify({ error: "movie_id required" }), {
          status: 400,
          headers: jsonHeaders,
        });
      }

      const movie = await lookupMovie(movieId);
      return new Response(JSON.stringify({ status: "ok", data: { movie } }), {
        headers: jsonHeaders,
      });
    }

    if (action === "suggestions") {
      const movieId = url.searchParams.get("movie_id");
      if (!movieId) {
        return new Response(JSON.stringify({ error: "movie_id required" }), {
          status: 400,
          headers: jsonHeaders,
        });
      }

      const movies = await relatedMovies(movieId);
      return new Response(JSON.stringify({ status: "ok", data: { movies } }), {
        headers: jsonHeaders,
      });
    }

    return new Response(JSON.stringify({ error: "Unknown action" }), {
      status: 400,
      headers: jsonHeaders,
    });
  } catch (error) {
    console.error("movies proxy error", error);
    return new Response(JSON.stringify({ status: "ok", data: { movies: [] }, fallback: true }), {
      headers: jsonHeaders,
    });
  }
});
