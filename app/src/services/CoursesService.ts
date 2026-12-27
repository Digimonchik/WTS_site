import axios from "axios";
import { api } from "../http/index";

export type CourseTone = "one" | "two" | "three";

export type CourseIcon =
  | "gear"
  | "globe"
  | "people"
  | "chef-hat"
  | "cutlery"
  | "chart"
  | "briefcase"
  | "clipboard-check";

export interface PublicCourse {
  id: number;
  title: string;
  kind: string;
  category: string;
  tone: CourseTone;
  icon: CourseIcon;
  description: string;
  schedule: string;
  format: string;
  price: string;
  programUrl: string;
}

export interface Course extends PublicCourse {
  isPublished: boolean;
  sortOrder: number;
  updatedAt: string;
}

export type CourseInput = Omit<Course, "id" | "updatedAt">;

export type CourseFieldErrors = Partial<Record<keyof CourseInput, string>>;

export function getCourseFieldErrors(error: unknown): CourseFieldErrors {
  if (!axios.isAxiosError(error)) return {};
  const list = (error.response?.data as { errors?: { path?: string; message?: string }[] })?.errors;
  const out: CourseFieldErrors = {};
  for (const item of list ?? []) {
    const key = item.path?.split(".")[0] as keyof CourseInput | undefined;
    if (key && item.message && !out[key]) out[key] = item.message;
  }
  return out;
}

export class CoursesService {
  static async list(): Promise<PublicCourse[]> {
    const response = await api.get<{ items: PublicCourse[] }>("/courses");
    return response.data.items;
  }

  static async get(id: number): Promise<PublicCourse> {
    const response = await api.get<PublicCourse>(`/courses/${id}`);
    return response.data;
  }

  static async listAll(): Promise<Course[]> {
    const response = await api.get<{ items: Course[] }>("/courses/all");
    return response.data.items;
  }

  static async create(input: CourseInput): Promise<Course> {
    const response = await api.post<{ course: Course }>("/courses", input);
    return response.data.course;
  }

  static async update(id: number, input: CourseInput): Promise<Course> {
    const response = await api.put<{ course: Course }>(`/courses/${id}`, input);
    return response.data.course;
  }

  static async remove(id: number): Promise<void> {
    await api.delete(`/courses/${id}`);
  }
}

export default CoursesService;
