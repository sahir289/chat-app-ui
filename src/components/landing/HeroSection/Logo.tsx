import Image from "next/image";
import Link from "next/link";
import type { MouseEvent } from "react";

type LogoProps = {
  onHomeClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
};

export default function Logo({ onHomeClick }: LogoProps) {
    return (
        <Link
            href="/"
            className="hero-nav-logo relative flex shrink-0 items-center outline-offset-4"
            onClick={onHomeClick}
        >
            <div className="relative h-8 w-28 md:h-10 xl:w-32">
                {/* <Image
                    src="/mitraVarta.svg"
                    alt="Mitra Varta logo"
                    fill
                    className="object-contain object-left"
                    priority
                    draggable={false}
                    onContextMenu={(e) => e.preventDefault()}
                /> */}
                QueriesResolve
            </div>
        </Link>
    );
}
