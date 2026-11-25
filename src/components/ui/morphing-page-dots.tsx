"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface MorphingPageDotsProps {
  total: number;
  initialPage?: number;
  activeIndex?: number;
  page?: number;
  onChange?: (page: number) => void;
  className?: string;
  showArrows?: boolean;
  size?: "sm" | "default";
}

export default function MorphingPageDots({
  total,
  initialPage = 0,
  activeIndex,
  page: controlledPage,
  onChange,
  className = "",
  showArrows = true,
  size = "default",
}: MorphingPageDotsProps) {
  const isControlled = activeIndex !== undefined || controlledPage !== undefined;
  const [uncontrolledPage, setUncontrolledPage] = useState(initialPage);
  const page = isControlled ? (activeIndex ?? controlledPage ?? 0) : uncontrolledPage;

  const isSmall = size === "sm";
  const activeWidth = isSmall ? 14 : 18;
  const dotDiameter = isSmall ? 5 : 6;
  const arrowSize = isSmall ? 11 : 13;

  const handlePageChange = (nextPage: number) => {
    const clamped = Math.max(0, Math.min(total - 1, nextPage));
    if (!isControlled) {
      setUncontrolledPage(clamped);
    }
    onChange?.(clamped);
  };

  const goPrev = () => {
    if (page > 0) {
      handlePageChange(page - 1);
    }
  };

  const goNext = () => {
    if (page < total - 1) {
      handlePageChange(page + 1);
    }
  };

  if (total <= 0) return null;

  return (
    <div
      className={`morphing-page-dots flex items-center justify-center gap-2 py-1 ${className}`}
      onMouseDown={(e) => e.preventDefault()}
    >
      {showArrows && (
        <ChevronLeft
          onClick={goPrev}
          size={arrowSize}
          aria-label="Previous page"
          role="button"
          className={`morphing-arrow cursor-pointer text-muted-foreground transition hover:text-foreground ${
            page === 0 ? "opacity-30 pointer-events-none" : ""
          }`}
        />
      )}

      <div className="flex items-center gap-1.5">
        {Array.from({ length: total }).map((_, i) => {
          const isActive = i === page;
          return (
            <motion.div
              key={i}
              role="button"
              aria-label={`Page ${i + 1}`}
              aria-current={isActive ? "page" : undefined}
              className={`relative cursor-pointer ${
                isActive ? "bg-primary" : "bg-muted-foreground/40"
              }`}
              onClick={() => handlePageChange(i)}
              animate={{
                width: isActive ? activeWidth : dotDiameter,
                height: dotDiameter,
                borderRadius: 9999,
              }}
              transition={{ type: "spring", stiffness: 300, damping: 24 }}
            >
              {isActive && (
                <AnimatePresence>
                  <motion.span
                    key="ripple"
                    className="absolute inset-0 rounded-full bg-primary/30"
                    initial={{ scale: 0.8, opacity: 0.6 }}
                    animate={{ scale: 1.6, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6 }}
                  />
                </AnimatePresence>
              )}
            </motion.div>
          );
        })}
      </div>

      {showArrows && (
        <ChevronRight
          onClick={goNext}
          size={arrowSize}
          aria-label="Next page"
          role="button"
          className={`morphing-arrow cursor-pointer text-muted-foreground transition hover:text-foreground ${
            page === total - 1 ? "opacity-30 pointer-events-none" : ""
          }`}
        />
      )}
    </div>
  );
}
