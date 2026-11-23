import type { ReactNode } from "react";

import type { CourseIcon, CourseTone } from "../services/CoursesService";
import {
  BriefcaseIcon,
  ChartIcon,
  ChefHatIcon,
  ClipboardCheckIcon,
  CutleryIcon,
  GearIcon,
  GlobeIcon,
  PeopleIcon,
} from "../assets/icons";

export const COURSE_ICONS: Array<{ id: CourseIcon; label: string; icon: ReactNode }> = [
  { id: "gear", label: "Обладнання", icon: <GearIcon /> },
  { id: "globe", label: "Кухні світу", icon: <GlobeIcon /> },
  { id: "people", label: "Сервіс", icon: <PeopleIcon /> },
  { id: "chef-hat", label: "Кулінарія", icon: <ChefHatIcon /> },
  { id: "cutlery", label: "Ресторанна справа", icon: <CutleryIcon /> },
  { id: "chart", label: "Фінанси", icon: <ChartIcon /> },
  { id: "briefcase", label: "Управління", icon: <BriefcaseIcon /> },
  { id: "clipboard-check", label: "Безпека та HACCP", icon: <ClipboardCheckIcon /> },
];

export const COURSE_TONES: Array<{ id: CourseTone; label: string }> = [
  { id: "one", label: "Зелений" },
  { id: "two", label: "Помаранчевий" },
  { id: "three", label: "Фіолетовий" },
];

export const courseIcon = (id: CourseIcon): ReactNode =>
  COURSE_ICONS.find((item) => item.id === id)?.icon ?? <GearIcon />;
