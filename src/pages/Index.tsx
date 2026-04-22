import SearchBar from "@/components/SearchBar";
import BookRow from "@/components/BookRow";
import ReadingZone from "@/components/ReadingZone";
import DailyQuote from "@/components/DailyQuote";
import { useTrendingBooks, useBooksBySubject } from "@/hooks/useBooks";
import { usePersonalizedSubjects } from "@/hooks/usePersonalized";
import { motion } from "framer-motion";

const HomePage = () => {
  const { data: trending, isLoading: trendingLoading } = useTrendingBooks();
  const { data: scifi, isLoading: scifiLoading } = useBooksBySubject("science_fiction");
  const { data: mystery, isLoading: mysteryLoading } = useBooksBySubject("mystery");
  const { data: romance, isLoading: romanceLoading } = useBooksBySubject("romance");
  const { recommendedSubject, recommendedLabel } = usePersonalizedSubjects();
  const { data: personalized, isLoading: personalizedLoading } = useBooksBySubject(recommendedSubject);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="gradient-hero py-14 px-4 border-b border-border" role="banner">
        <div className="max-w-6xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-3 tracking-tight">
              Discover Your Next{" "}
              <span className="gradient-text">Great Read</span>
            </h1>
            <p className="text-muted-foreground text-sm sm:text-base max-w-md mx-auto mb-7">
              Explore, curate, and enjoy books with personalized recommendations.
            </p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.15 }}>
            <SearchBar />
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8" role="main">
        <DailyQuote />
        <ReadingZone />

        {recommendedSubject && (
          <BookRow
            title={`✨ ${recommendedLabel}`}
            books={personalized || []}
            isLoading={personalizedLoading}
            showLayoutToggle
          />
        )}
        <BookRow title="Trending Now" books={trending || []} isLoading={trendingLoading} showLayoutToggle />
        <BookRow title="Science Fiction" books={scifi || []} isLoading={scifiLoading} />
        <BookRow title="Mystery & Thriller" books={mystery || []} isLoading={mysteryLoading} />
        <BookRow title="Romance" books={romance || []} isLoading={romanceLoading} />
      </section>
    </div>
  );
};

export default HomePage;
