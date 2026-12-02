import Link from "next/link";
import { Microscope, Wrench, LucideIcon } from "lucide-react";
import { APPROACH_COLORS } from "@/constants/colors";
import { Category } from "@/lib/types";

export const APPROACH_ICONS: Record<string, LucideIcon> = {
  "alignment-engineering": Wrench,
  "misalignment-science": Microscope,
};

interface ApproachBadgeProps {
  approach: Category;
  size?: "sm" | "lg";
}

export default function ApproachBadge({ approach, size = "sm" }: ApproachBadgeProps) {
  const Icon = APPROACH_ICONS[approach.id];
  const sizeClasses = size === "lg" ? "text-base px-3 py-1" : "text-xs px-2 py-0.5";
  return (
    <Link
      href={`/broad-approaches#approach-${approach.id}`}
      className={`inline-flex items-center gap-1.5 rounded-full transition-colors font-medium border whitespace-nowrap ${sizeClasses} ${APPROACH_COLORS}`}
      title={approach.description}
    >
      {Icon && <Icon className={size === "lg" ? "w-4 h-4" : "w-3 h-3"} />}
      {approach.name}
    </Link>
  );
}
