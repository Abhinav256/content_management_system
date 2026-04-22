export interface Book {
  key: string;
  title: string;
  author_name?: string[];
  cover_i?: number;
  first_publish_year?: number;
  subject?: string[];
  ratings_average?: number;
  edition_count?: number;
}

export interface BookDetails {
  key: string;
  title: string;
  description?: string | { value: string };
  covers?: number[];
  subjects?: string[];
}

const BASE = "https://openlibrary.org";

export const searchBooks = async (query: string, limit = 20): Promise<Book[]> => {
  const res = await fetch(`${BASE}/search.json?q=${encodeURIComponent(query)}&limit=${limit}&fields=key,title,author_name,cover_i,first_publish_year,subject,ratings_average,edition_count`);
  const data = await res.json();
  return data.docs || [];
};

export const getTrendingBooks = async (subject = "popular", limit = 20): Promise<Book[]> => {
  const res = await fetch(`${BASE}/search.json?q=subject:${subject}&sort=rating&limit=${limit}&fields=key,title,author_name,cover_i,first_publish_year,subject,ratings_average,edition_count`);
  const data = await res.json();
  return data.docs || [];
};

export const getBooksBySubject = async (subject: string, limit = 20): Promise<Book[]> => {
  const res = await fetch(`${BASE}/subjects/${encodeURIComponent(subject)}.json?limit=${limit}`);
  const data = await res.json();
  return (data.works || []).map((w: any) => ({
    key: w.key,
    title: w.title,
    author_name: w.authors?.map((a: any) => a.name),
    cover_i: w.cover_id,
  }));
};

export const getBookDetails = async (key: string): Promise<BookDetails | null> => {
  const cleanKey = key.startsWith("/works/") ? key : `/works/${key}`;
  const res = await fetch(`${BASE}${cleanKey}.json`);
  if (!res.ok) return null;
  return res.json();
};

export const getReadableEdition = async (workKey: string): Promise<string | null> => {
  const cleanKey = workKey.startsWith("/works/") ? workKey : `/works/${workKey}`;
  try {
    const res = await fetch(`${BASE}${cleanKey}/editions.json?limit=20`);
    if (!res.ok) return null;
    const data = await res.json();
    const editions = data.entries || [];
    const readable = editions.find((e: any) => e.ocaid);
    if (readable?.ocaid) {
      return `https://archive.org/details/${readable.ocaid}/mode/2up`;
    }
    return null;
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
