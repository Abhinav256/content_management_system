// Public movie feed/search API — proxied through our edge function for reliable loading
import { supabase } from "@/integrations/supabase/client";

export interface Movie {
  id: number;
  title: string;
  year: number;
  rating: number;
  runtime: number;
  genres: string[];
  summary: string;
  description_full: string;
  language: string;
  medium_cover_image: string;
  large_cover_image: string;
  background_image: string;
  background_image_original: string;
  yt_trailer_code: string;
  imdb_code: string;
}

const FUNCTION_URL = `https://${import.meta.env.VITE_SUPABASE_PROJECT_ID}.supabase.co/functions/v1/movies`;

async function callProxy(params: Record<string, string>): Promise<any> {
  const url = new URL(FUNCTION_URL);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

  const { data: { session } } = await supabase.auth.getSession();
  const res = await fetch(url.toString(), {
    headers: {
      apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
      Authorization: `Bearer ${session?.access_token ?? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
    },
  });
  if (!res.ok) return null;
  return await res.json();
}

export const fetchMovies = async (params: {
  query?: string;
  genre?: string;
  sort_by?: "rating" | "year" | "download_count" | "like_count" | "date_added";
  limit?: number;
  page?: number;
} = {}): Promise<Movie[]> => {
  const proxyParams: Record<string, string> = { action: "list" };
  if (params.query) proxyParams.query_term = params.query;
  if (params.genre) proxyParams.genre = params.genre;
  proxyParams.sort_by = params.sort_by ?? "rating";
  proxyParams.limit = String(params.limit ?? 20);
  proxyParams.page = String(params.page ?? 1);
  proxyParams.minimum_rating = "6";

  const data = await callProxy(proxyParams);
  return data?.data?.movies ?? [];
};

export const fetchMovieDetails = async (movieId: number): Promise<Movie | null> => {
  const data = await callProxy({ action: "detail", movie_id: String(movieId) });
  return data?.data?.movie ?? null;
};

export const fetchSuggestions = async (movieId: number): Promise<Movie[]> => {
  const data = await callProxy({ action: "suggestions", movie_id: String(movieId) });
  return data?.data?.movies ?? [];
};
