const STORAGE_KEY = "access_token";
const WEB_STORAGE_KEY = "rehablens_access_token";
const STORAGE_PREFIX = "rehablens-auth_";

export function createAuthStorage({
  isNativePlatform = false,
  secureStorage = null,
  webStorage = null,
} = {}) {
  let prefixPromise = null;

  async function prepareSecureStorage() {
    if (!secureStorage) {
      throw new Error("Secure storage is unavailable on this device.");
    }

    if (!prefixPromise) {
      prefixPromise = secureStorage
        .setKeyPrefix(STORAGE_PREFIX)
        .catch((error) => {
          prefixPromise = null;
          throw error;
        });
    }

    await prefixPromise;
  }

  function requireWebStorage() {
    if (!webStorage) {
      throw new Error("Browser session storage is unavailable.");
    }

    return webStorage;
  }

  return {
    async setToken(token) {
      if (typeof token !== "string" || !token.trim()) {
        throw new TypeError("A valid authentication token is required.");
      }

      if (isNativePlatform) {
        await prepareSecureStorage();
        await secureStorage.set(STORAGE_KEY, token);
        return;
      }

      requireWebStorage().setItem(WEB_STORAGE_KEY, token);
    },

    async getToken() {
      if (isNativePlatform) {
        await prepareSecureStorage();
        const token = await secureStorage.get(STORAGE_KEY);

        if (token === null) return null;

        if (typeof token !== "string") {
          throw new Error("Stored authentication token has an invalid format.");
        }

        return token;
      }

      return requireWebStorage().getItem(WEB_STORAGE_KEY);
    },

    async removeToken() {
      if (isNativePlatform) {
        await prepareSecureStorage();
        await secureStorage.remove(STORAGE_KEY);
        return;
      }

      requireWebStorage().removeItem(WEB_STORAGE_KEY);
    },
  };
}
