import Link from "next/link";

interface WatermarkProps {
  platformName?: string;
  homepageUrl?: string;
  className?: string;
}

export function Watermark({
  platformName = "Queries Resolve",
  homepageUrl,
  className = "",
}: WatermarkProps) {
  const watermarkText = `Powered by ${platformName}`;
  const url = homepageUrl || process.env.NEXT_PUBLIC_APP_URL || "#";

  return (
    <Link
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`block w-full text-center text-[11px] leading-4 font-medium text-blue-500 transition-all duration-200 hover:text-blue-600 hover:underline ${className}`}
      aria-label={`${watermarkText} - Visit ${platformName} website`}
    >
      {watermarkText}
    </Link>
  );
}
