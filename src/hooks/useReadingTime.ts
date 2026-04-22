import { useEffect, useRef, useState } from "react";
import { useLogActivity } from "@/hooks/useActivityLog";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export const useTrackReadingTime = (bookKey: string | undefined) => {
  const logActivity = useLogActivity();
  const { user } = useAuth();
  const startTime = useRef(Date.now());
  const [sessionElapsed, setSessionElapsed] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval>>();

  // Fetch accumulated time from DB
  const { data: accumulatedSeconds = 0 } = useQuery({
    queryKey: ["accumulated-reading-time", bookKey, user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("activity_logs")
        .select("metadata")
        .eq("action_type", "reading_time")
        .eq("book_key", bookKey!)
        .eq("user_id", user!.id);
      if (error) throw error;
      return (data || []).reduce((sum, log) => sum + ((log.metadata as any)?.seconds || 0), 0);
    },
    enabled: !!bookKey && !!user,
    staleTime: 1000 * 60 * 5,
  });

  // Live timer
  useEffect(() => {
    if (!bookKey) return;
    setSessionElapsed(0);
    startTime.current = Date.now();
    timerRef.current = setInterval(() => {
      setSessionElapsed(Math.round((Date.now() - startTime.current) / 1000));
    }, 1000);

    return () => {
      clearInterval(timerRef.current);
      const seconds = Math.round((Date.now() - startTime.current) / 1000);
      if (seconds >= 3) {
        logActivity.mutate({
          action_type: "reading_time",
          book_key: bookKey,
          metadata: { seconds },
        });
      }
    };
  }, [bookKey]);

  return { totalElapsed: accumulatedSeconds + sessionElapsed };
};

export const useTopReadBooks = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["top-read-books", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("activity_logs")
        .select("book_key, metadata")
        .eq("action_type", "reading_time")
        .order("created_at", { ascending: false })
        .limit(200);

      if (error) throw error;
      if (!data || data.length === 0) return [];

      // Aggregate reading time per book
      const timeMap: Record<string, number> = {};
      for (const log of data) {
        const key = log.book_key;
        if (!key) continue;
        const seconds = (log.metadata as any)?.seconds || 0;
        timeMap[key] = (timeMap[key] || 0) + seconds;
      }

      // Sort by time and return top subjects/keys
      return Object.entries(timeMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([key, seconds]) => ({ bookKey: key, totalSeconds: seconds }));
    },
    enabled: !!user,
    staleTime: 1000 * 60 * 5,
  });
};
