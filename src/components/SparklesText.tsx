"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface SparklesTextProps {
  children: React.ReactNode;
  className?: string;
  isChampion?: boolean;
}

/**
 * Highlights the #1 player's name with a subtle, star-free shimmer inside the text itself.
 */
export function SparklesText({
  children,
  className,
  isChampion = false,
}: SparklesTextProps) {
  return (
    <span
      className={cn(
        "truncate inline-block min-w-0 max-w-full align-bottom",
        isChampion ? "fh-champion-shimmer" : "fh-leader-shimmer",
        className
      )}
    >
      {children}
    </span>
  );
}
