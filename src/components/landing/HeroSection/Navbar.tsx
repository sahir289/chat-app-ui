"use client";

import Logo from "./Logo";
import { useLandingNavHash } from "../useLandingNavHash";
import PremiumNavbar from "@/components/navbar/Navbar";

type NavLink = {
  label: string;
  href: string;
};

const navLinks: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Testimonials", href: "#testimonials" },
];

export default function Navbar() {
  const { handleNavLinkClick, locationHash } = useLandingNavHash();
  const activeHref = locationHash || "/";

  return (
    <PremiumNavbar
      logo={<Logo onHomeClick={(e) => handleNavLinkClick(e, "/")} />}
      links={navLinks}
      onNavLinkClick={handleNavLinkClick}
      activeHref={activeHref}
    />
  );
}
