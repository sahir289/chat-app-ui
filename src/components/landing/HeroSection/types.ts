import type { ReactNode } from "react";

export interface NavLinkItem {
  href: string;
  label: string;
}

export interface FloatingCardProps {
  children: ReactNode;
  className?: string;
}

export interface CTAButtonsProps {
  primaryHref?: string;
  secondaryHref?: string;
  className?: string;
}
