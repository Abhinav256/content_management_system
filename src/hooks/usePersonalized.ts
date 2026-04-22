import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

// Map search terms to subjects for personalization
const SEARCH_TO_SUBJECT: Record<string, { subject: string; label: string }> = {
  fantasy: { subject: "fantasy", label: "Recommended Fantasy" },
  horror: { subject: "horror", label: "Horror for You" },
  thriller: { subject: "thriller", label: "Thriller Picks" },
  history: { subject: "history", label: "History Picks" },
  science: { subject: "science", label: "Science Reads" },
  romance: { subject: "romance", label: "Romance for You" },
  mystery: { subject: "mystery", label: "Mystery Picks" },
  adventure: { subject: "adventure", label: "Adventure Awaits" },
  biography: { subject: "biography", label: "Biographies for You" },
  poetry: { subject: "poetry", label: "Poetry Collection" },
  philosophy: { subject: "philosophy", label: "Philosophy Reads" },
  psychology: { subject: "psychology", label: "Psychology Picks" },
  fiction: { subject: "fiction", label: "Recommended Fiction" },
  comics: { subject: "comics", label: "Comics & Graphic Novels" },
  programming: { subject: "programming", label: "Programming Books" },
  cooking: { subject: "cooking", label: "Cooking & Recipes" },
  art: { subject: "art", label: "Art & Design" },
  travel: { subject: "travel", label: "Travel Books" },
  children: { subject: "children", label: "Children's Books" },
};

export const usePersonalizedSubjects = () => {
  const { user } = useAuth();

  const { data } = useQuery({
    queryKey: ["personalized-subject", user?.id],
    queryFn: async () => {
      // Get recent search queries
      const { data: logs } = await supabase
        .from("activity_logs")
        .select("search_query, action_type, book_key")
        .order("created_at", { ascending: false })
        .limit(50);

      if (!logs || logs.length === 0) return null;

      // Analyze search queries to find interests
      const searchQueries = logs
        .filter((l) => l.search_query)
        .map((l) => l.search_query!.toLowerCase());

      // Find matching subjects from search history
      for (const query of searchQueries) {
        for (const [keyword, info] of Object.entries(SEARCH_TO_SUBJECT)) {
          if (query.includes(keyword)) {
            return info;
          }
        }
      }

      // Default based on most viewed
      const viewCount = logs.filter((l) => l.action_type === "view").length;
      if (viewCount > 5) {
        return { subject: "bestsellers", label: "Recommended for You" };
      }

      return null;
    },
    enabled: !!user,
    staleTime: 1000 * 60 * 10,
  });

  return {
    recommendedSubject: data?.subject || "",
    recommendedLabel: data?.label || "Recommended for You",
  };
};
