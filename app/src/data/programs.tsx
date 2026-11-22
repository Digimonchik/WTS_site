import type { ReactNode } from "react";

import type { CourseLevel } from "../ui/CourseCard/CourseCard";
import {
  ChartIcon,
  ChefHatIcon,
  CutleryIcon,
  GearIcon,
  GlobeIcon,
  PeopleIcon,
} from "../assets/icons";

import equipmentPdf from "../Pages/Programs/PDF/Equipment.pdf";
import cuisinePdf from "../Pages/Programs/PDF/national_cuisine.pdf";
import servicePdf from "../Pages/Programs/PDF/Proc_organization.pdf";
import culinaryPdf from "../Pages/Programs/PDF/Prod_technology.pdf";
import restaurantPdf from "../Pages/Programs/PDF/restaurants_basics.pdf";
import financePdf from "../Pages/Programs/PDF/finances.pdf";

export interface Program {
  id: string;
  category: string;
  title: string;
  level: CourseLevel;
  icon: ReactNode;
  pdf: string;
}

export const PROGRAMS: Program[] = [
  {
    id: "equipment",
    category: "Обладнання",
    title: "Особливості експлуатації і технічного сервісу технологічного обладнання харчових виробництв",
    level: "one",
    icon: <GearIcon />,
    pdf: equipmentPdf,
  },
  {
    id: "world-cuisine",
    category: "Кухні світу",
    title: "Особливості кухонь народів світу",
    level: "two",
    icon: <GlobeIcon />,
    pdf: cuisinePdf,
  },
  {
    id: "service",
    category: "Сервіс",
    title: "Організація виробництва, сервісу та обслуговування в закладах ресторанного господарства",
    level: "three",
    icon: <PeopleIcon />,
    pdf: servicePdf,
  },
  {
    id: "culinary",
    category: "Кулінарія",
    title: "Технологія виробництва кулінарної продукції",
    level: "one",
    icon: <ChefHatIcon />,
    pdf: culinaryPdf,
  },
  {
    id: "restaurant",
    category: "Ресторанна справа",
    title: "Основи ресторанної справи",
    level: "two",
    icon: <CutleryIcon />,
    pdf: restaurantPdf,
  },
  {
    id: "finance",
    category: "Фінанси",
    title: "Фінансова діяльність суб'єктів господарювання",
    level: "three",
    icon: <ChartIcon />,
    pdf: financePdf,
  },
];
