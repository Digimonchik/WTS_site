import { api } from "../http/index";

export interface ContentEntry {
  key: string;
  value: string;
  section: string;
  note: string | null;
  updatedAt: string;
}

class ContentService {
  static async getOverrides(): Promise<Record<string, string>> {
    const response = await api.get("/content");
    return response.data ?? {};
  }

  static async getEntries(): Promise<ContentEntry[]> {
    const response = await api.get("/content/entries");
    return response.data.items;
  }

  static async save(
    key: string,
    value: string,
    section: string,
    note?: string
  ): Promise<ContentEntry> {
    const response = await api.put(`/content/${key}`, { value, section, note });
    return response.data.entry;
  }

  static async reset(key: string): Promise<void> {
    await api.delete(`/content/${key}`);
  }
}

export { ContentService };
