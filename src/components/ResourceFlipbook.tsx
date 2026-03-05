import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Lock } from "lucide-react";

interface ResourceFlipbookProps {
  pages: string[];
  alt: string;
  /** If set, show a lock overlay on the last visible page and call onPurchasePrompt when user tries to go further */
  gatedAfter?: number;
  onPurchasePrompt?: () => void;
}

export function ResourceFlipbook({ pages, alt, gatedAfter, onPurchasePrompt }: ResourceFlipbookProps) {
  const [currentPage, setCurrentPage] = useState(0);
  const [direction, setDirection] = useState(0);

  const isGated = gatedAfter !== undefined;
  const isLastPage = currentPage === pages.length - 1;

  const paginate = (newDirection: number) => {
    const next = currentPage + newDirection;
    if (next < 0) return;
    // If trying to go past last page and gated, trigger purchase prompt
    if (next >= pages.length) {
      if (isGated && onPurchasePrompt) onPurchasePrompt();
      return;
    }
    setDirection(newDirection);
    setCurrentPage(next);
  };

  const variants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 40 : -40,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (dir: number) => ({
      x: dir > 0 ? -40 : 40,
      opacity: 0,
    }),
  };

  return (
    <div className="relative group">
      {/* Page container with shadow/depth effect */}
      <div className="relative overflow-hidden rounded-lg bg-background/50 shadow-[0_8px_30px_-12px_hsl(var(--glow)/0.15)] border border-border/50">
        <div className="aspect-[8.5/11] relative overflow-hidden">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.img
              key={currentPage}
              src={pages[currentPage]}
              alt={`${alt} — page ${currentPage + 1}`}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="absolute inset-0 w-full h-full object-cover object-top"
              loading="lazy"
            />
          </AnimatePresence>

          {/* Frosted lock overlay on last page when gated */}
          {isGated && isLastPage && (
            <div className="absolute inset-0 bg-background/60 backdrop-blur-[6px] flex flex-col items-center justify-center gap-3 z-10">
              <div className="h-10 w-10 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center">
                <Lock className="h-4.5 w-4.5 text-primary" />
              </div>
              <p className="text-sm font-semibold text-foreground">Purchase to unlock</p>
              <p className="text-xs text-muted-foreground max-w-[180px] text-center leading-relaxed">
                Get the full resource with your course purchase
              </p>
            </div>
          )}
        </div>

        {/* Navigation arrows — visible on hover */}
        {pages.length > 1 && (
          <>
            <button
              onClick={(e) => { e.stopPropagation(); paginate(-1); }}
              disabled={currentPage === 0}
              className="absolute left-1.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-background/80 backdrop-blur-sm border border-border/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-0 hover:bg-background z-20"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-3.5 w-3.5 text-foreground" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); paginate(1); }}
              disabled={false}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-background/80 backdrop-blur-sm border border-border/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-background z-20"
              aria-label="Next page"
            >
              <ChevronRight className="h-3.5 w-3.5 text-foreground" />
            </button>
          </>
        )}
      </div>

      {/* Page indicator dots */}
      {pages.length > 1 && (
        <div className="flex items-center justify-center gap-1.5 mt-2">
          {pages.map((_, i) => (
            <button
              key={i}
              onClick={() => { setDirection(i > currentPage ? 1 : -1); setCurrentPage(i); }}
              className={`h-1.5 rounded-full transition-all duration-200 ${
                i === currentPage
                  ? "w-4 bg-primary"
                  : "w-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/50"
              }`}
              aria-label={`Page ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
