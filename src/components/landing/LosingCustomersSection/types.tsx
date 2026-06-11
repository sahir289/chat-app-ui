import type { ReactNode } from "react";

export type ProblemCard = {
  id: number;
  title: ReactNode;
  image?: string;
  alt?: string;
  priority?: boolean;
  size: "large" | "small";
  imagePosition?: "center" | "right";
  /** Shorter card height only; width matches all other cards (100%) */
  compact?: boolean;
};