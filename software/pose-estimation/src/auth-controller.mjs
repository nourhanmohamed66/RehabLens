export function createAuthController({ api, storage }) {
  let currentUser = null;

  return {
    getCurrentUser() {
      return currentUser;
    },

    async restoreSession() {
      const token = await storage.getToken();

      if (!token) {
        currentUser = null;
        return null;
      }

      try {
        const result = await api.getCurrentUser(token);

        if (!result?.user?.id || !result.user.email) {
          throw new Error("The server returned invalid account information.");
        }

        currentUser = result.user;
        return currentUser;
      } catch (error) {
        if (error?.status === 401) {
          await storage.removeToken();
          currentUser = null;
          return null;
        }

        throw error;
      }
    },

    async requestCode(email) {
      return api.requestLoginCode(email.trim());
    },

    async verifyCode(email, code) {
      const result = await api.verifyLoginCode(email.trim(), code.trim());

      if (
        typeof result?.token !== "string" ||
        !result.token ||
        !result.user?.id ||
        !result.user.email
      ) {
        throw new Error("The server returned an invalid login response.");
      }

      await storage.setToken(result.token);
      currentUser = result.user;

      return currentUser;
    },

    async signOut() {
      const token = await storage.getToken();

      try {
        if (token) {
          await api.logout(token);
        }
      } finally {
        await storage.removeToken();
        currentUser = null;
      }
    },
  };
}
