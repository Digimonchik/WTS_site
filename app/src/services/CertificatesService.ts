import axios from "axios";
import { api } from "../http/index";

export type Certificate = {
  name: string;
  bearer: string;
  id: string | number;
  seria: string;
  number: string;
  date: string;
  description: string;
};

/** Текст ошибки из ответа сервера ({ error }) или запасной вариант. */
export function getApiErrorMessage(
  error: unknown,
  fallback = "Неизвестная ошибка"
): string {
  if (axios.isAxiosError(error)) {
    const serverError = (error.response?.data as { error?: string } | undefined)
      ?.error;
    return serverError || fallback;
  }
  return fallback;
}

class CertificatesService {
  static async getAll(): Promise<Certificate[]> {
    const response = await api.get("/certificates/getall");
    return response.data;
  }

  static async add(certificate: Certificate): Promise<Certificate> {
    const response = await api.post("/certificates/add", certificate);
    return { ...certificate, id: response.data };
  }

  static async update(certificate: Certificate): Promise<Certificate> {
    const response = await api.post("/certificates/update", certificate);
    return response.data;
  }

  static async remove(id: string | number): Promise<void> {
    await api.delete(`/certificates/${id}`);
  }
}

export { CertificatesService };
