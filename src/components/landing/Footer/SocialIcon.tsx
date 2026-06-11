"use client";

import Link from "next/link";
import type { FooterSocialLink } from "./types";

type SocialIconProps = {
  social: FooterSocialLink;
};

export function SocialIcon({ social }: SocialIconProps) {
  return (
    <Link
      href={`https://${social.href}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={social.label}
      className="flex h-9 w-9 items-center justify-center rounded-[6px] border border-white/25 text-white/90 transition-colors hover:border-[#EAAA3C]/50 hover:bg-white/5 hover:text-[#EAAA3C]"
    >
      <span className="sr-only">{social.label}</span>
      {social.svg}
    </Link>
  );
}
