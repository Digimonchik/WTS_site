import { api } from "../http/index";

export interface RegistrationData {
  login?: string;
  password: string;
  firstName: string;
  lastName: string;
  patronymic: string;
  email: string;
}

export class AuthService {
  static login(login: string, password: string) {
    return api.post("/login", { login, password });
  }

  static registration(data: RegistrationData) {
    const body: RegistrationData = { ...data };
    if (!body.login) delete body.login;
    return api.post("/registration", body);
  }

  static logout() {
    return api.post("/logout");
  }

  static checkUser() {
    return api.get("/refresh", { withCredentials: true });
  }
}

export default AuthService;
