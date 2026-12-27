import { api } from "../http/index";

export interface EnrollRequest {
  name: string;
  email: string;
  phone: string;
  message: string;
  courseName: string;
}

export class EnrollService {
  static async send(formData: EnrollRequest) {
    await api.post("/send-email", { formData });
  }
}

export default EnrollService;
