"use client";

import { usePathname } from "next/navigation";
import { footerNavColumns } from "@/constants/data";
import { FooterBrand } from "./FooterBrand";
import { FooterColumn } from "./FooterColumn";
import { FooterWatermark } from "./FooterWatermark";

type FooterProps = {
  /** Landing: white section above has rounded bottom; footer top stays flat. */
  variant?: "landing" | "default";
};

export function Footer({ variant = "default" }: FooterProps) {
  const pathname = usePathname();

  if (pathname.startsWith("/dashboard")) {
    return null;
  }

  const topRadiusClass =
    variant === "landing"
      ? ""
      : "rounded-t-[32px] sm:rounded-t-[40px] lg:rounded-t-[48px]";

  return (
    <footer
      className={`relative overflow-hidden bg-black text-white ${topRadiusClass}`}
    >
      {/* Watermark image: above bg-black */}
      <FooterWatermark />

      {/* Footer content: above watermark */}
      <div className="relative z-[20] mx-auto w-full max-w-[85%] px-0 pb-28 pt-14 sm:pt-16 lg:pb-36 lg:pt-20">
        <div className="flex flex-col gap-12 lg:flex-row lg:items-start lg:justify-between lg:gap-16 xl:gap-20">
          <FooterBrand />

          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3 sm:gap-x-10 lg:gap-x-14 xl:gap-x-20">
            {footerNavColumns.map((column) => (
              <FooterColumn key={column.title} column={column} />
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
