import { supabase } from "@/integrations/supabase/client";

export interface Book {
  key: string;
  title: string;
  author_name?: string[];
  cover_i?: number;
  cover_url?: string;
  first_publish_year?: number;
  subject?: string[];
  ratings_average?: number;
  edition_count?: number;
  description?: string;
  previewLink?: string;
  embeddable?: boolean;
}

export interface BookDetails {
  key: string;
  title: string;
  description?: string | { value: string };
  covers?: number[];
  cover_url?: string;
  subjects?: string[];
  authors?: string[];
  previewLink?: string;
  embeddable?: boolean;
  publishedDate?: string;
  pageCount?: number;
  averageRating?: number;
}

const callGoogleBooks = async (params: Record<string, string>) => {
  const query = new URLSearchParams(params).toString();
  const { data, error } = await supabase.functions.invoke("google-books?" + query, {
    method: "GET",
  });
  if (error) throw error;
  return data;
};

const mapVolumeToBook = (item: any): Book => {
  const info = item.volumeInfo || {};
  return {
    key: item.id,
    title: info.title || "Untitled",
    author_name: info.authors,
    cover_url: info.imageLinks?.thumbnail?.replace("http:", "https:"),
    first_publish_year: info.publishedDate ? parseInt(info.publishedDate) : undefined,
    subject: info.categories,
    ratings_average: info.averageRating,
    description: info.description,
    previewLink: info.previewLink,
    embeddable: item.accessInfo?.embeddable,
  };
};

export const searchBooks = async (query: string, limit = 20): Promise<Book[]> => {
  const data = await callGoogleBooks({ action: "search", q: query, maxResults: String(limit) });
  return (data.items || []).map(mapVolumeToBook);
};

export const getTrendingBooks = async (_subject = "fiction", limit = 20): Promise<Book[]> => {
  const data = await callGoogleBooks({ action: "trending", maxResults: String(limit) });
  return (data.items || []).map(mapVolumeToBook);
};

export const getBooksBySubject = async (subject: string, limit = 20): Promise<Book[]> => {
  const data = await callGoogleBooks({ action: "subject", subject, maxResults: String(limit) });
  return (data.items || []).map(mapVolumeToBook);
};

export const getBookDetails = async (volumeId: string): Promise<BookDetails | null> => {
  try {
    const data = await callGoogleBooks({ action: "detail", volumeId });
    const info = data.volumeInfo || {};
    return {
      key: data.id,
      title: info.title || "Untitled",
      description: info.description,
      cover_url: info.imageLinks?.large || info.imageLinks?.medium || info.imageLinks?.thumbnail
        ? (info.imageLinks.large || info.imageLinks.medium || info.imageLinks.thumbnail).replace("http:", "https:")
        : undefined,
      subjects: info.categories,
      authors: info.authors,
      previewLink: info.previewLink,
      embeddable: data.accessInfo?.embeddable,
      publishedDate: info.publishedDate,
      pageCount: info.pageCount,
      averageRating: info.averageRating,
    };
  } catch {
    return null;
  }
};

export const getCoverUrl = (coverId?: number | string, size: "S" | "M" | "L" = "M") => {
  if (!coverId) return null;
  return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;
};

export const getBookDescription = (desc?: string | { value: string }): string => {
  if (!desc) return "No description available.";
  if (typeof desc === "string") return desc;
  return desc.value || "No description available.";
};

export const getGoogleBooksReaderUrl = (volumeId: string): string => {
  return `https://books.google.com/books?id=${volumeId}&printsec=frontcover&output=reader&hl=en`;
};

export const getGoogleBooksEmbedUrl = (volumeId: string): string => {
  return `https://books.google.com/books?id=${volumeId}&lpg=PP1&pg=PP1&output=embed`;
};
