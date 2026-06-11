import { Check, TriangleAlert, X } from "lucide-react";
import { ComparisonStatus } from "./types";


type StatusIconProps = {
  status: ComparisonStatus;
};

export function StatusIcon({ status }: StatusIconProps) {
  if (status === "yes") {
    return (
      <span className="inline-flex size-[15px] items-center justify-center rounded-[4px] bg-neutral-950 text-white">
        <Check className="size-[10px] stroke-[3]" />
      </span>
    );
  }

  if (status === "partial") {
    return (
      <span className="inline-flex size-[15px] items-center justify-center text-neutral-900">
        <TriangleAlert className="size-[13px] stroke-[1.8]" />
      </span>
    );
  }

  return (
    <span className="inline-flex size-[15px] items-center justify-center rounded-[3px] bg-neutral-200 text-neutral-500">
      <X className="size-[10px] stroke-[2.5]" />
    </span>
  );
}
