"use client";

import Image from "next/image";
import Link from "next/link";
import { footerBrand } from "@/constants/data";

export function FooterBrand() {
  return (
    <div className="flex max-w-[340px] flex-col">
      <Link href="/" className="inline-flex w-fit outline-offset-4">
        <div className="relative h-[40px] w-[170px] sm:h-[44px] sm:w-[187px]">
          {/* <Image
            src="/mitraVartaFooterLogo.svg"
            alt="Mitra Varta"
            fill
            className="object-contain object-left"
            draggable={false}
            onContextMenu={(e) => e.preventDefault()}
          /> */}
          QueriesResolve
        </div>
      </Link>

      <p className="mt-1 text-[13px] font-medium tracking-wide text-white/80">
        {footerBrand.tagline}
      </p>

      <p className="mt-5 max-w-[300px] text-[15px] leading-[1.6] text-white/85">
        {footerBrand.description}
      </p>

      <p className="mt-8 text-[14px] text-white/45">
        {footerBrand.copyright}
        <a
          href="https://serviots.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#EAAA3C] hover:underline"
        >
          A product of KhelGuru
        </a>
      </p>

      <nav aria-label="Social media" className="mt-5 flex items-center gap-2.5">
        {/* {footerSocialLinks.map((social) => (
          <SocialIcon key={social.label} social={social} />
        ))} */}
      </nav>
    </div>
  );
}
