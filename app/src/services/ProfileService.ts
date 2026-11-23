import { api } from "../http/index";
import type { UserInfo } from "../store/ReduxStore/authSlice";

export interface ProfileData {
  lastName: string;
  firstName: string;
  patronymic: string;
  email: string;
  phone: string;
}

export class ProfileService {
  static async update(data: ProfileData): Promise<UserInfo> {
    const response = await api.put<{ userInfo: UserInfo }>("/profile", data);
    return response.data.userInfo;
  }
}

export default ProfileService;
