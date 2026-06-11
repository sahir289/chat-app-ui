import Image from "next/image";
import { Star } from "lucide-react";
import { TestimonialCardSvg } from "@/constants/svgIcons";

type TestimonialCardProps = {
  name: string;
  username: string;
  review: string;
  avatar: string;
};

export default function TestimonialCard({
  name,
  username,
  review,
  avatar,
}: TestimonialCardProps) {
  return (
    <article className="w-[280px] shrink-0 rounded-[24px] border bg-[#FFFFFF] border-[#E0E0E0] px-5 py-5 sm:w-[320px] sm:px-6 sm:py-6 lg:w-[350px] lg:rounded-[26px]">
      <div className="text-[44px] font-bold leading-none tracking-[-0.08em] text-[#111111]">
        <TestimonialCardSvg />
      </div>

      <div className="mt-4 flex items-center gap-1 text-[#F9AE0E]">
        {Array.from({ length: 5 }).map((_, index) => (
          <Star key={index} className="h-4 w-4 fill-current stroke-current" />
        ))}
      </div>

      <p className="mt-4 min-h-[130px] text-[15px] leading-[1.65] tracking-[-0.02em] text-[#4c4c4c] sm:text-[16px]">
        “{review}”
      </p>

      <div className="mt-7 flex items-center gap-3">
        <div className="relative h-11 w-11 overflow-hidden rounded-full">
          <Image
            src={avatar}
            alt={name}
            fill
            className="object-cover"
          />
        </div>

        <div>
          <h3 className="text-[16px] font-semibold tracking-[-0.02em] text-[#222222]">
            {name}
          </h3>
          <p className="text-[14px] tracking-[-0.02em] text-[#9a9aa4]">
            {username}
          </p>
        </div>
      </div>
    </article>
  );
}