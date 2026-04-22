import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const GOOGLE_BOOKS_BASE = "https://www.googleapis.com/books/v1";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const API_KEY = Deno.env.get("GOOGLE_BOOKS_API");
    if (!API_KEY) throw new Error("GOOGLE_BOOKS_API secret is not configured");

    const url = new URL(req.url);
    const action = url.searchParams.get("action");

    let apiUrl: string;

    switch (action) {
      case "search": {
        const q = url.searchParams.get("q") || "";
        const maxResults = url.searchParams.get("maxResults") || "20";
        apiUrl = `${GOOGLE_BOOKS_BASE}/volumes?q=${encodeURIComponent(q)}&maxResults=${maxResults}&key=${API_KEY}`;
        break;
      }
      case "subject": {
        const subject = url.searchParams.get("subject") || "";
        const maxResults = url.searchParams.get("maxResults") || "20";
        apiUrl = `${GOOGLE_BOOKS_BASE}/volumes?q=subject:${encodeURIComponent(subject)}&orderBy=relevance&maxResults=${maxResults}&key=${API_KEY}`;
        break;
      }
      case "trending": {
        const maxResults = url.searchParams.get("maxResults") || "20";
        apiUrl = `${GOOGLE_BOOKS_BASE}/volumes?q=subject:fiction&orderBy=newest&maxResults=${maxResults}&key=${API_KEY}`;
        break;
      }
      case "detail": {
        const volumeId = url.searchParams.get("volumeId") || "";
        apiUrl = `${GOOGLE_BOOKS_BASE}/volumes/${volumeId}?key=${API_KEY}`;
        break;
      }
      default:
        return new Response(JSON.stringify({ error: "Invalid action" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }

    // Retry on transient 5xx errors (Google Books occasionally returns 503)
    let response: Response | null = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      response = await fetch(apiUrl);
      if (response.ok) break;
      const errText = await response.text();
      console.error(`Google Books API error [${response.status}] (attempt ${attempt + 1}):`, errText);
      if (response.status < 500) break; // don't retry 4xx
      await new Promise((r) => setTimeout(r, 300 * (attempt + 1)));
    }

    if (!response || !response.ok) {
      const status = response?.status ?? 503;
      // Transient upstream failure → return empty payload with 200 so the UI doesn't crash
      if (status >= 500) {
        const emptyShape = action === "detail" ? {} : { kind: "books#volumes", totalItems: 0, items: [] };
        return new Response(
          JSON.stringify({ ...emptyShape, fallback: true, upstreamStatus: status }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      return new Response(JSON.stringify({ error: `Google Books API error: ${status}` }), {
        status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("google-books error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
