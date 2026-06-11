import type { ReactNode } from "react";

export type FooterLinkItem = {
  label: string;
  href: string;
};

export type FooterNavColumn = {
  title: string;
  links: readonly FooterLinkItem[];
};

export type FooterSocialLink = {
  label: string;
  href: string;
  svg: ReactNode;
};
