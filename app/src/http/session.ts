const FLAG = "wts_session";
const LEGACY_KEYS = ["token", "user"];

let accessToken: string | null = null;

const storage = {
  get(key: string) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      return;
    }
  },
  remove(key: string) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      return;
    }
  },
};

export const getAccessToken = () => accessToken;

export function startSession(token: string) {
  accessToken = token;
  storage.set(FLAG, "1");
}

export function endSession() {
  accessToken = null;
  storage.remove(FLAG);
  LEGACY_KEYS.forEach(storage.remove);
}

export function hasSession() {
  if (storage.get("token")) {
    storage.set(FLAG, "1");
    LEGACY_KEYS.forEach(storage.remove);
  }
  return storage.get(FLAG) === "1";
}
