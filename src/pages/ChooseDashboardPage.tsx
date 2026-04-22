import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { BookOpen, Film, ArrowRight } from "lucide-react";

const ChooseDashboardPage = () => {
  return (
    <div className="min-h-screen gradient-hero flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-10"
        >
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-3 tracking-tight">
            What would you like to <span className="gradient-text">explore</span>?
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            Choose a dashboard to get started.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <Link
              to="/library"
              className="group block bg-card border border-border rounded-2xl p-7 shadow-card hover:shadow-elegant hover:border-primary/40 transition-all"
            >
              <div className="w-14 h-14 rounded-xl gradient-primary flex items-center justify-center mb-5">
                <BookOpen className="w-7 h-7 text-primary-foreground" />
              </div>
              <h2 className="font-display text-xl font-bold text-foreground mb-2">
                Library Management
              </h2>
              <p className="text-muted-foreground text-sm mb-5">
                Discover books, track your reading, and curate your favorites with personalized recommendations.
              </p>
              <span className="inline-flex items-center gap-1.5 text-primary text-sm font-medium group-hover:gap-2.5 transition-all">
                Open Library <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Link
              to="/movies"
              className="group block bg-card border border-border rounded-2xl p-7 shadow-card hover:shadow-elegant hover:border-primary/40 transition-all"
            >
              <div className="w-14 h-14 rounded-xl gradient-primary flex items-center justify-center mb-5">
                <Film className="w-7 h-7 text-primary-foreground" />
              </div>
              <h2 className="font-display text-xl font-bold text-foreground mb-2">
                Movies Recommendation
              </h2>
              <p className="text-muted-foreground text-sm mb-5">
                Browse trending and top-rated movies powered by an open-source movie database.
              </p>
              <span className="inline-flex items-center gap-1.5 text-primary text-sm font-medium group-hover:gap-2.5 transition-all">
                Open Movies <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ChooseDashboardPage;
