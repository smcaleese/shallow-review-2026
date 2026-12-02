/**
 * Color schemes for the sections, matching the bubble charts.
 * Using complete class strings for Tailwind purging
 */
export interface SectionColors {
  text: string;
  heading: string;
  hover: string;
  groupHover: string;
  bgLight: string;
  hoverBg: string;
  accent: string;
  dot: string;
  rgb: [number, number, number]; // same as dot, for the canvas graph
}

const SECTION_COLORS: Record<string, SectionColors> = {
  training_aligned_models: {
    text: "text-blue-700",
    heading: "text-blue-900",
    hover: "hover:text-blue-900",
    groupHover: "group-hover:text-blue-700",
    bgLight: "bg-blue-50/30",
    hoverBg: "hover:bg-blue-100",
    accent: "bg-blue-900",
    dot: "bg-blue-600",
    rgb: [37, 99, 235],
  },
  understanding_models: {
    text: "text-orange-700",
    heading: "text-orange-900",
    hover: "hover:text-orange-900",
    groupHover: "group-hover:text-orange-700",
    bgLight: "bg-orange-50/30",
    hoverBg: "hover:bg-orange-100",
    accent: "bg-orange-900",
    dot: "bg-orange-600",
    rgb: [234, 88, 12],
  },
  deploying_models_safely: {
    text: "text-emerald-700",
    heading: "text-emerald-900",
    hover: "hover:text-emerald-900",
    groupHover: "group-hover:text-emerald-700",
    bgLight: "bg-emerald-50/30",
    hoverBg: "hover:bg-emerald-100",
    accent: "bg-emerald-900",
    dot: "bg-emerald-500",
    rgb: [16, 185, 129],
  },
  make_ai_solve_it: {
    text: "text-amber-700",
    heading: "text-amber-900",
    hover: "hover:text-amber-900",
    groupHover: "group-hover:text-amber-700",
    bgLight: "bg-amber-50/30",
    hoverBg: "hover:bg-amber-100",
    accent: "bg-amber-900",
    dot: "bg-amber-500",
    rgb: [245, 158, 11],
  },
  theory_and_foundations: {
    text: "text-pink-700",
    heading: "text-pink-900",
    hover: "hover:text-pink-900",
    groupHover: "group-hover:text-pink-700",
    bgLight: "bg-pink-50/30",
    hoverBg: "hover:bg-pink-100",
    accent: "bg-pink-900",
    dot: "bg-pink-500",
    rgb: [236, 72, 153],
  },
  wider_picture: {
    text: "text-green-700",
    heading: "text-green-900",
    hover: "hover:text-green-900",
    groupHover: "group-hover:text-green-700",
    bgLight: "bg-green-50/30",
    hoverBg: "hover:bg-green-100",
    accent: "bg-green-900",
    dot: "bg-green-700",
    rgb: [21, 128, 61],
  },
};

export function getSectionColors(sectionId: string): SectionColors {
  const colors = SECTION_COLORS[sectionId];
  if (!colors) throw new Error(`No colors for section "${sectionId}": add them to src/constants/colors.ts`);
  return colors;
}

export const APPROACH_COLORS = "bg-teal-50 text-teal-700 border-teal-200";
export const TARGET_CASE_COLORS = "bg-violet-50 text-violet-700 border-violet-200";
