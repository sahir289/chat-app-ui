import { Bot } from "lucide-react";

export default function HeroBadge() {
  return (
    <div className="mt-[16px] inline-flex items-center gap-2 rounded-[14px] border border-[#4f4f4f] bg-white/35 px-4 py-[6px] text-[#555555]">
      <Bot className="h-5 w-5 stroke-[1.9]" />
      <span className="text-[12px] font-medium tracking-[-0.03em] md:text-[16px] xl:text-[18px]">
        Empowering Digital Transformation
      </span>
    </div>
  );
}
