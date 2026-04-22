import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const pageTitles: Record<string, string> = {
  "/": "BookMind — AI-Powered Book Discovery",
  "/search": "Search Books — BookMind",
  "/favorites": "Your Favorites — BookMind",
  "/profile": "Profile — BookMind",
  "/translator": "Translator — BookMind",
  "/auth": "Sign In — BookMind",
};

const SEOHead = () => {
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname;
    const title = pageTitles[path] || "BookMind — AI-Powered Book Discovery";
    document.title = title;

    // Update meta description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement("meta");
      metaDesc.setAttribute("name", "description");
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute(
      "content",
      "BookMind is an AI-powered personalized content management system for book discovery, recommendations, and intelligent reading experiences."
    );

    // OG tags
    const setOG = (property: string, content: string) => {
      let tag = document.querySelector(`meta[property="${property}"]`);
      if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute("property", property);
        document.head.appendChild(tag);
      }
      tag.setAttribute("content", content);
    };

    setOG("og:title", title);
    setOG("og:description", "AI-powered personalized book discovery and content management platform.");
    setOG("og:type", "website");
  }, [location.pathname]);

  return null;
};

export default SEOHead;
