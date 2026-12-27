import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  Briefcase,
  Car,
  HeartHandshake,
  LayoutGrid,
  PawPrint,
  Scissors,
  Sparkles,
  Trees,
  Wrench,
} from "lucide-react";
import type { JobCategory, JobFilter } from "@/lib/categories";

export type CategoryVisual = {
  icon: LucideIcon;
  placeholderClassName: string;
  iconClassName: string;
  filterIconClassName: string;
};

export const CATEGORY_VISUALS: Record<JobCategory, CategoryVisual> = {
  Ogród: {
    icon: Trees,
    placeholderClassName: "bg-green-100",
    iconClassName: "text-green-700",
    filterIconClassName: "text-green-700",
  },
  Sprzątanie: {
    icon: Sparkles,
    placeholderClassName: "bg-blue-100",
    iconClassName: "text-blue-700",
    filterIconClassName: "text-blue-700",
  },
  Naprawy: {
    icon: Wrench,
    placeholderClassName: "bg-amber-100",
    iconClassName: "text-amber-700",
    filterIconClassName: "text-amber-700",
  },
  Kosmetyka: {
    icon: Scissors,
    placeholderClassName: "bg-pink-100",
    iconClassName: "text-pink-700",
    filterIconClassName: "text-pink-700",
  },
  Zwierzęta: {
    icon: PawPrint,
    placeholderClassName: "bg-orange-100",
    iconClassName: "text-orange-700",
    filterIconClassName: "text-orange-700",
  },
  Opieka: {
    icon: HeartHandshake,
    placeholderClassName: "bg-purple-100",
    iconClassName: "text-purple-700",
    filterIconClassName: "text-purple-700",
  },
  Transport: {
    icon: Car,
    placeholderClassName: "bg-[#1e3a5f]",
    iconClassName: "text-white",
    filterIconClassName: "text-[#1e3a5f]",
  },
  Korepetycje: {
    icon: BookOpen,
    placeholderClassName: "bg-indigo-100",
    iconClassName: "text-indigo-700",
    filterIconClassName: "text-indigo-700",
  },
  Inne: {
    icon: Briefcase,
    placeholderClassName: "bg-gray-100",
    iconClassName: "text-gray-600",
    filterIconClassName: "text-gray-600",
  },
};

export const ALL_CATEGORIES_ICON = LayoutGrid;

export function getFilterIcon(filter: JobFilter): LucideIcon {
  if (filter === "Wszystkie") {
    return ALL_CATEGORIES_ICON;
  }

  return CATEGORY_VISUALS[filter].icon;
}
