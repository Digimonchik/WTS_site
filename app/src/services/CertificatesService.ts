import axios from "axios";
import { api } from "../http/index";

export type Certificate = {
  id: number;
  name: string;
  bearer: string;
  seria: string;
  number: string;
  date: string;
  description: string;
};

export type CertificateInput = Omit<Certificate, "id">;

export type PublicCertificate = CertificateInput;

export type CertificatePage = {
  items: Certificate[];
  total: number;
  page: number;
  limit: number;
};

export type FieldErrors = Partial<Record<keyof CertificateInput, string>>;

export function getApiErrorMessage(
  error: unknown,
  fallback = "Неизвестная ошибка"
): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { error?: string; message?: string }
      | undefined;
    return data?.error || data?.message || fallback;
  }
  return fallback;
}

export function getFieldErrors(error: unknown): FieldErrors {
  if (!axios.isAxiosError(error)) return {};
  const list = (error.response?.data as { errors?: { path?: string; message?: string }[] })
    ?.errors;
  const out: FieldErrors = {};
  for (const e of list ?? []) {
    const key = e.path?.split(".")[0] as keyof CertificateInput | undefined;
    if (key && e.message && !out[key]) out[key] = e.message;
  }
  return out;
}

export const statusOf = (error: unknown) =>
  axios.isAxiosError(error) ? error.response?.status : undefined;

class CertificatesService {
  static async check(seria: string, number: string): Promise<PublicCertificate | null> {
    try {
      const response = await api.get("/certificates/check", { params: { seria, number } });
      return response.data;
    } catch (e) {
      if (statusOf(e) === 404) return null;
      throw e;
    }
  }

  static async getAll(): Promise<Certificate[]> {
    const response = await api.get("/certificates/getall");
    return response.data;
  }

  static async list(page = 1, limit = 20, q = ""): Promise<CertificatePage> {
    const response = await api.get("/certificates", { params: { page, limit, q } });
    return response.data;
  }

  static async add(certificate: CertificateInput): Promise<Certificate> {
    const response = await api.post("/certificates/add", certificate);
    return { ...certificate, id: response.data.id };
  }

  static async update(certificate: Partial<CertificateInput> & { id: number }): Promise<Certificate> {
    const response = await api.post("/certificates/update", certificate);
    return response.data.certificate;
  }

  static async remove(id: number): Promise<void> {
    await api.delete(`/certificates/${id}`);
  }
}

export { CertificatesService };
