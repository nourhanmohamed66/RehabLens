export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function createApiClient(baseUrl, fetchImpl = globalThis.fetch) {
  async function request(path, { method = "GET", token, body } = {}) {
    if (!baseUrl) {
      throw new Error("API base URL is not configured.");
    }

    const headers = {};

    if (body !== undefined) {
      headers["Content-Type"] = "application/json";
    }

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    let response;

    try {
      response = await fetchImpl(`${baseUrl}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch {
      throw new Error("Unable to connect to the RehabLens server.");
    }

    let data = {};

    try {
      data = await response.json();
    } catch {
      // Keep the default empty response for non-JSON responses.
    }

    if (!response.ok) {
      throw new ApiError(
        typeof data.error === "string"
          ? data.error
          : "The request could not be completed.",
        response.status
      );
    }

    return data;
  }

  return {
    requestLoginCode(email) {
      return request("/auth/code", {
        method: "POST",
        body: { email },
      });
    },

    verifyLoginCode(email, code) {
      return request("/auth/login", {
        method: "POST",
        body: { email, code },
      });
    },

    getCurrentUser(token) {
      return request("/auth/me", { token });
    },

    logout(token) {
      return request("/auth/logout", {
        method: "POST",
        token,
      });
    },

    createSession(token, session) {
      return request("/sessions", {
        method: "POST",
        token,
        body: session,
      });
    },

    getSessions(token, { limit = 50, offset = 0 } = {}) {
      const params = new URLSearchParams({ limit, offset });
      return request(`/sessions?${params}`, { token });
    },

    getSessionSummary(token) {
      return request("/sessions/summary", { token });
    },
  };
}
