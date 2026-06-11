"use client";

import { type MouseEvent, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";

type NavItemProps = {
  label: string;
  href: string;
  onClick: (e: MouseEvent<HTMLAnchorElement>) => void;
  isActive?: boolean;
};

export default function NavItem({ label, href, onClick, isActive = false }: NavItemProps) {
  const [isHoveredOrFocused, setIsHoveredOrFocused] = useState(false);
  const reduceMotion = useReducedMotion();
  const visualActive = isHoveredOrFocused || isActive;

  return (
    <Link
      href={href}
      onClick={onClick}
      onMouseEnter={() => setIsHoveredOrFocused(true)}
      onMouseLeave={() => setIsHoveredOrFocused(false)}
      onFocus={() => setIsHoveredOrFocused(true)}
      onBlur={() => setIsHoveredOrFocused(false)}
      className="group relative inline-flex items-center justify-center rounded-full px-1 py-1 text-[14px] font-medium tracking-[-0.02em] text-[#242424] transition-colors duration-200 hover:text-[#f59e0b] focus-visible:text-[#f59e0b] focus-visible:outline-none xl:text-[16px]"
      aria-label={label}
      aria-current={isActive ? "page" : undefined}
    >
      {reduceMotion ? (
        <span className={`whitespace-nowrap transition-colors duration-150 ${visualActive ? "text-[#f59e0b]" : "text-[#242424]"}`}>
          {label}
        </span>
      ) : (
        <span className="relative inline-block h-[1.25em] overflow-hidden whitespace-nowrap leading-none">
          <span className="invisible">{label}</span>
          <motion.span
            className="absolute inset-0 text-[#242424]"
            animate={visualActive ? { y: "-115%", opacity: 0 } : { y: "0%", opacity: 1 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden
          >
            {label}
          </motion.span>
          <motion.span
            className="absolute inset-0 text-[#f59e0b]"
            animate={visualActive ? { y: "0%", opacity: 1 } : { y: "115%", opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden
          >
            {label}
          </motion.span>
        </span>
      )}
    </Link>
  );
}
