import { useMutation, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export const useLogActivity = () => {
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (activity: { action_type: string; book_key?: string; search_query?: string; metadata?: Record<string, any> }) => {
      if (!user) return;
      await supabase.from("activity_logs").insert({
        user_id: user.id,
        ...activity,
      });
    },
  });
};

export const useActivityStats = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["activity-stats", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("activity_logs")
        .select("action_type, book_key, search_query, created_at")
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw error;

      const totalViews = data.filter((a) => a.action_type === "view").length;
      const totalSearches = data.filter((a) => a.action_type === "search").length;
      const recentSearches = [...new Set(data.filter((a) => a.search_query).map((a) => a.search_query))].slice(0, 5);

      return { totalViews, totalSearches, recentSearches, recentActivity: data.slice(0, 10) };
    },
    enabled: !!user,
  });
};
