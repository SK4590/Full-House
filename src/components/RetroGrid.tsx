"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface RetroGridProps {
  className?: string;
}

/**
 * Magic UI-inspired 3D perspective scrolling retro grid background.
 * Uses CSS classes defined in globals.css to adapt seamlessly to Dark & Light modes
 * while respecting prefers-reduced-motion.
 */
export function RetroGrid({ className }: RetroGridProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("retro-grid-root", className)}
    >
      <div className="retro-grid-perspective">
        <div className="retro-grid-plane" />
      </div>
      <div className="retro-grid-fade" />
    </div>
  );
}
