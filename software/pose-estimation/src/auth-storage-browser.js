import { Capacitor } from "@capacitor/core";
import { SecureStorage } from "@aparajita/capacitor-secure-storage";
import { createAuthStorage } from "./auth-storage.mjs";

export const authStorage = createAuthStorage({
  isNativePlatform: Capacitor.isNativePlatform(),
  secureStorage: SecureStorage,
  webStorage:
    typeof window !== "undefined" ? window.sessionStorage : null,
});
