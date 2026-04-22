import { useQuery } from "@tanstack/react-query";
import { searchBooks, getTrendingBooks, getBooksBySubject, Book } from "@/lib/googleBooks";

export const useSearchBooks = (query: string) => {
  return useQuery({
    queryKey: ["books", "search", query],
    queryFn: () => searchBooks(query),
    enabled: query.length > 2,
    staleTime: 1000 * 60 * 5,
  });
};

export const useTrendingBooks = () => {
  return useQuery({
    queryKey: ["books", "trending"],
    queryFn: () => getTrendingBooks("fiction", 20),
    staleTime: 1000 * 60 * 30,
  });
};

export const useBooksBySubject = (subject: string) => {
  return useQuery({
    queryKey: ["books", "subject", subject],
    queryFn: () => getBooksBySubject(subject),
    staleTime: 1000 * 60 * 30,
  });
};
