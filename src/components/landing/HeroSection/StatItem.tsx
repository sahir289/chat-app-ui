import type { ReactNode } from "react";

type StatItemProps = {
  icon: ReactNode;
  label: string;
};

export default function StatItem({ icon, label }: StatItemProps) {
  return (
    <div className="flex items-center justify-center gap-4">
      <div className="text-[#FBB405] size-[30px]">{icon}</div>
      <span className="text-[#FFFFFF] font-montserrat font-medium text-[16px] 2xl:text-[20px] leading-[1.6] tracking-[-0.02em]">
        {label}
      </span>
    </div>
  );
}
