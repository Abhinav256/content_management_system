import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getBookDetails, getGoogleBooksEmbedUrl } from "@/lib/googleBooks";
import { ArrowLeft, BookOpen, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const ReaderPage = () => {
  const { workId } = useParams<{ workId: string }>();
  const navigate = useNavigate();

  const { data: details, isLoading } = useQuery({
    queryKey: ["book-detail", workId],
    queryFn: () => getBookDetails(workId || ""),
    enabled: !!workId,
  });

  const embedUrl = workId ? getGoogleBooksEmbedUrl(workId) : null;
  const previewLink = details?.previewLink;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-muted-foreground">Loading book...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header bar */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-card"
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(`/book/${workId}`)}
            className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <span className="text-sm font-display font-semibold text-foreground truncate max-w-[300px]">
            {details?.title || "Reading"}
          </span>
        </div>
        {previewLink && (
          <a href={previewLink} target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="sm" className="gap-1.5 text-xs">
              <ExternalLink className="w-3 h-3" />
              Open in Google Books
            </Button>
          </a>
        )}
      </motion.div>

      {/* Reader iframe */}
      <div className="flex-1">
        <iframe
          src={embedUrl!}
          className="w-full h-[calc(100vh-49px)] border-0"
          allowFullScreen
          title={details?.title || "Book Reader"}
          sandbox="allow-scripts allow-same-origin allow-popups"
        />
      </div>
    </div>
  );
};

export default ReaderPage;
