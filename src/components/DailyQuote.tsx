import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Quote } from "lucide-react";

const QUOTES = [
  { text: "A reader lives a thousand lives before he dies. The man who never reads lives only one.", author: "George R.R. Martin" },
  { text: "There is no friend as loyal as a book.", author: "Ernest Hemingway" },
  { text: "Until I feared I would lose it, I never loved to read. One does not love breathing.", author: "Harper Lee" },
  { text: "Books are a uniquely portable magic.", author: "Stephen King" },
  { text: "Reading is essential for those who seek to rise above the ordinary.", author: "Jim Rohn" },
  { text: "The more that you read, the more things you will know.", author: "Dr. Seuss" },
  { text: "I do believe something very magical can happen when you read a good book.", author: "J.K. Rowling" },
  { text: "A book is a dream that you hold in your hand.", author: "Neil Gaiman" },
  { text: "Reading gives us someplace to go when we have to stay where we are.", author: "Mason Cooley" },
  { text: "One glance at a book and you hear the voice of another person.", author: "Ralph Waldo Emerson" },
  { text: "Think before you speak. Read before you think.", author: "Fran Lebowitz" },
  { text: "We read to know we're not alone.", author: "William Nicholson" },
];

const DailyQuote = () => {
  const { data: quote } = useQuery({
    queryKey: ["daily-quote", Date.now()],
    queryFn: () => {
      return QUOTES[Math.floor(Math.random() * QUOTES.length)];
    },
    staleTime: Infinity,
    gcTime: 0,
  });

  if (!quote) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="relative bg-card border border-border rounded-xl p-6 shadow-card overflow-hidden mb-10"
    >
      <Quote className="absolute top-4 left-4 w-8 h-8 text-primary/15" />
      <div className="relative z-10 text-center max-w-xl mx-auto">
        <p className="font-display text-base sm:text-lg italic text-foreground leading-relaxed">
          "{quote.text}"
        </p>
        <p className="text-sm text-muted-foreground mt-3 font-medium">
          — {quote.author}
        </p>
      </div>
    </motion.div>
  );
};

export default DailyQuote;
