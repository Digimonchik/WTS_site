import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { AuthService } from "../../services/AuthService";
import type { RegistrationData } from "../../services/AuthService";

export type AuthUser = {
  id?: string;
  login?: string;
  [key: string]: unknown;
};

export type UserInfo = {
  firstName?: string;
  lastName?: string;
  patronymic?: string;
  email?: string;
  phone?: string;
  role?: string;
  [key: string]: unknown;
};

export type TestDone = {
  bearer?: string;
  testName?: string;
  issuedAt?: string;
  [key: string]: unknown;
};

type AuthState = {
  user: AuthUser;
  userInfo: UserInfo;
  isAuth: boolean;
  isLoading: boolean;
  checked: boolean;
  testsDone: TestDone[];
  error: string;
  role: string;
};

const initialState: AuthState = {
  user: { id: "", login: "" },
  userInfo: {},
  isAuth: false,
  isLoading: true,
  checked: false,
  testsDone: [],
  error: "",
  role: "роль",
};

export interface AuthError {
  message: string;
  status?: number;
  fields: Record<string, string>;
}

function authError(e: unknown, fallback: string): AuthError {
  const response = (e as { response?: { status?: number; data?: unknown } })?.response;
  const fields: Record<string, string> = {};
  const list = (response?.data as { errors?: { path?: string; message?: string }[] } | undefined)?.errors;
  for (const item of list ?? []) {
    const key = item.path?.split(".")[0];
    if (key && item.message && !fields[key]) fields[key] = item.message;
  }
  return { message: serverMessage(e, fallback), status: response?.status, fields };
}

function serverMessage(e: unknown, fallback: string): string {
  const data = (e as { response?: { data?: unknown } })?.response?.data;

  if (typeof data === "string") return data;
  if (data && typeof data === "object" && "message" in data) {
    return String((data as { message: unknown }).message);
  }
  return fallback;
}

type LoginPayload = {
  user: AuthUser;
  userInfo: UserInfo;
  testsDone: TestDone[];
  role: string;
};

export const login = createAsyncThunk<
  LoginPayload,
  { login: string; password: string },
  { rejectValue: AuthError }
>("auth/login", async ({ login: userLogin, password }, { rejectWithValue }) => {
  try {
    const response = await AuthService.login(userLogin, password);
    const user = response.data.user;

    localStorage.setItem("token", response.data.accessToken);
    localStorage.setItem("user", user?.id ?? "");

    return {
      user,
      userInfo: response.data.userInfo ?? {},
      testsDone: response.data.info?.testsDone ?? [],
      role: response.data.userInfo?.role ?? "",
    };
  } catch (e) {
    return rejectWithValue(authError(e, "Не вдалося увійти"));
  }
});

type RegistrationPayload = {
  user: AuthUser;
  userInfo: UserInfo;
  role: string;
};

export const registration = createAsyncThunk<
  RegistrationPayload,
  RegistrationData,
  { rejectValue: AuthError }
>("auth/registration", async (form, { rejectWithValue }) => {
  try {
    const response = await AuthService.registration(form);

    const user = response.data.user;

    localStorage.setItem("token", response.data.accessToken);
    localStorage.setItem("user", user?.id ?? "");

    return {
      user,
      userInfo: response.data.userInfo ?? {},
      role: response.data.userInfo?.role ?? "",
    };
  } catch (e) {
    return rejectWithValue(authError(e, "Не вдалося зареєструватися"));
  }
});

type CheckAuthPayload = {
  user: AuthUser;
  userInfo: UserInfo;
  testsDone: TestDone[];
  role: string;
};

export const checkAuth = createAsyncThunk<
  CheckAuthPayload,
  void,
  { rejectValue: string }
>("auth/check", async (_, { rejectWithValue }) => {
  try {
    const response = await AuthService.checkUser();
    const user = response.data.user;

    localStorage.setItem("token", response.data.accessToken);
    localStorage.setItem("user", user?.id ?? "");

    return {
      user,
      userInfo: response.data.userInfo ?? {},
      testsDone: response.data.info?.testsDone ?? [],
      role: response.data.userInfo?.role ?? "",
    };
  } catch (e) {
    return rejectWithValue(serverMessage(e, "Сесія недійсна"));
  }
});

export const logout = createAsyncThunk("auth/logout", async () => {
  try {
    await AuthService.logout();
  } catch {
    return;
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAuth(state, action: PayloadAction<boolean>) {
      state.isAuth = action.payload;
    },
    setUser(state, action: PayloadAction<AuthUser>) {
      state.user = action.payload;
    },
    setUserInfo(state, action: PayloadAction<UserInfo>) {
      state.userInfo = action.payload;
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    },
    setTestsDone(state, action: PayloadAction<TestDone[]>) {
      state.testsDone = action.payload;
    },
    setRole(state, action: PayloadAction<string>) {
      state.role = action.payload;
    },
    setError(state, action: PayloadAction<string>) {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.fulfilled, (state, action) => {
        state.isAuth = true;
        state.checked = true;
        state.user = action.payload.user;
        state.userInfo = action.payload.userInfo;
        state.testsDone = action.payload.testsDone;
        state.role = action.payload.role;
        state.error = "";
      })
      .addCase(login.rejected, (state, action) => {
        state.error = action.payload?.message ?? "Не вдалося увійти";
      })

      .addCase(registration.fulfilled, (state, action) => {
        state.isAuth = true;
        state.checked = true;
        state.user = action.payload.user;
        state.userInfo = action.payload.userInfo;
        state.role = action.payload.role;
        state.error = "";
      })
      .addCase(registration.rejected, (state, action) => {
        state.error = action.payload?.message ?? "Не вдалося зареєструватися";
      })

      .addCase(checkAuth.fulfilled, (state, action) => {
        state.isAuth = true;
        state.user = action.payload.user;
        state.userInfo = action.payload.userInfo;
        state.testsDone = action.payload.testsDone;
        state.role = action.payload.role;
        state.isLoading = false;
        state.checked = true;
      })
      .addCase(checkAuth.rejected, (state) => {
        state.checked = true;
      })

      .addCase(logout.fulfilled, (state) => {
        state.isAuth = false;
        state.user = { id: "", login: "" };
        state.userInfo = {};
        state.testsDone = [];
        state.role = "роль";
      });
  },
});

export const {
  setAuth,
  setUser,
  setUserInfo,
  setLoading,
  setTestsDone,
  setRole,
  setError,
} = authSlice.actions;

export default authSlice.reducer;
