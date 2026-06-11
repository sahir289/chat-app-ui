"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isNavLinkActive } from "../navLinkUtils";
import { useLandingNavHash } from "../useLandingNavHash";
import type { FooterLinkItem } from "./types";

type FooterLinkProps = {
  link: FooterLinkItem;
};

export function FooterLink({ link }: FooterLinkProps) {
  const pathname = usePathname();
  const { locationHash, handleNavLinkClick } = useLandingNavHash();
  const active = isNavLinkActive(link.href, pathname, locationHash);

  return (
    <li>
      <Link
        href={link.href}
        className={`text-[15px] font-normal leading-relaxed transition-colors ${
          active ? "landing-footer-active" : "landing-footer-muted"
        }`}
        aria-current={active ? "page" : undefined}
        onClick={(e) => handleNavLinkClick(e, link.href)}
      >
        {link.label}
      </Link>
    </li>
  );
}
