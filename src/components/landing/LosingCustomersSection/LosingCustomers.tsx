import Image from "next/image";
import type { ReactNode } from "react";
import type { ProblemCard } from "./types";

export const cards: ProblemCard[] = [
  {
    id: 1,
    title: (
      <>
        They don’t find suitable <br className="hidden md:block" /> answers to their query
      </>
    ),
    image: "/images/suitableAnswers.avif",
    alt: "AI chatbot answering visitor questions instantly",
    priority: true,
    size: "large",
    imagePosition: "center",
  },
  {
    id: 2,
    title: "You miss the leads daily",
    image: "/images/leadsdaily.avif",
    alt: "Lead capture through AI chatbot",
    size: "large",
    imagePosition: "center",
    compact: true,
  },
  {
    id: 3,
    title: "You get a lot of repeat questions",
    image: "/images/repeatquestions.avif",
    alt: "Sales opportunity from chatbot engagement",
    size: "large",
    imagePosition: "right",
    compact: true,
  },
  {
    id: 4,
    title: "As a result, you miss the opportunity",
    image: "/images/theopportunity.avif",
    alt: "Automated answers to repeat customer questions",
    size: "large",
    imagePosition: "center",
  },
];

export const leftColumnCards = [cards[0], cards[2]];
export const rightColumnCards = [cards[1], cards[3]];

export function SectionHeader({
  title,
  description,
}: {
  title: ReactNode;
  description: string;
}) {
  return (
    <div className="mb-6 flex w-full flex-col items-start gap-4 md:mb-10 lg:flex-row md:items-start md:justify-between lg:gap-12">
      <h2 className="max-w-[680px] font-montserrat text-2xl md:text-[36px] xl:text-[48px] font-semibold leading-[1.05] text-[#242424]">
        {title}
      </h2>

      <p className="max-w-[460px] font-montserrat font-normal text-[#71717B] md:mt-6 text-[16px] 2xl:text-[18px] leading-[1.6] tracking-[-0.02em]">
        {description}
      </p>
    </div>
  );
}

export function ProblemCardItem({
  card,
  className = "",
}: {
  card: ProblemCard;
  className?: string;
}) {
  const isLarge = card.size === "large";
  const isCompact = Boolean(card.compact);

  const cardHeight = isCompact
    ? "h-[220px] sm:h-[240px] md:h-[250px] lg:h-[284px] xl:h-[350px]"
    : isLarge
      ? "h-[250px] md:h-[260px] lg:h-[300px] xl:h-[400px] 2xl:h-[450px]"
      : "h-[200px] md:h-[200px] lg:h-[220px] xl:h-[222px]";

  const imagePositionClass =
    card.imagePosition === "right"
      ? "right-0 max-md:left-1/2 max-md:right-auto max-md:-translate-x-1/2"
      : "left-1/2 -translate-x-1/2";

  return (
    <article
      className={`relative min-w-0 w-full overflow-hidden rounded-[20px] border border-[#E2E2E2] bg-white sm:rounded-[23px] ${cardHeight} ${className}`}
    >
      <div className="relative z-10 px-4 py-5 sm:py-6 md:py-8 lg:px-6">
        <h3 className="font-poppins text-[16px] font-semibold leading-[22px] text-[#292929] sm:text-[18px] sm:leading-[24px] lg:text-[25px]">
          {card.title}
        </h3>
      </div>

      {card.image && (
        <div className={`absolute bottom-0 ${imagePositionClass} w-full max-h-[55%] sm:max-h-none`}>
          <Image
            src={card.image}
            alt={card.alt || "Card image"}
            width={586}
            height={269}
            priority={card.priority}
            sizes="(max-width: 768px) 92vw, 45vw"
            className="h-auto w-full object-contain"
            draggable={false}
            onContextMenu={(e) => e.preventDefault()}
          />
        </div>
      )}
    </article>
  );
}
