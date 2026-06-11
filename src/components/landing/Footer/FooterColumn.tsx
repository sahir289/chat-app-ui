"use client";

import { FooterLink } from "./FooterLink";
import type { FooterNavColumn } from "./types";

type FooterColumnProps = {
  column: FooterNavColumn;
};

export function FooterColumn({ column }: FooterColumnProps) {
  return (
    <div className="min-w-[120px]">
      <h3 className="mb-5 text-[16px] font-semibold tracking-[-0.01em] text-white">
        {column.title}
      </h3>
      <ul className="flex flex-col gap-3">
        {column.links.map((link) => (
          <FooterLink key={link.label} link={link} />
        ))}
      </ul>
    </div>
  );
}
