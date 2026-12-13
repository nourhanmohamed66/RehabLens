
import {
  AuthError,
  requestLoginCode,
  verifyLoginCode,
  getAuthenticatedUser,
  logoutUser,
} from "./auth-service.js";

import {
  createExerciseSession,
  listExerciseSessions,
  getExerciseSummary,
} from "./session-service.js";

const ALLOWED_ORIGINS = new Set([
  "http://localhost:5173",
  "http://127.0.0.1:5173",
]);

function corsHeaders(origin) {
  const headers = {
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };

  if (ALLOWED_ORIGINS.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }

  return headers;
}

function jsonResponse(data, status = 200, headers = {}) {
  return Response.json(data, {
    status,
    headers,
  });
}

async function readJson(request) {
  let body;

  try {
    body = await request.json();
  } catch {
    throw new AuthError("Invalid JSON body.", 400);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AuthError("Invalid request body.", 400);
  }

  return body;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";
    const cors = corsHeaders(origin);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    if (origin && !ALLOWED_ORIGINS.has(origin)) {
      return jsonResponse({ error: "Origin not allowed." }, 403);
    }

    try {
      if (url.pathname === "/health" && request.method === "GET") {
        return jsonResponse({
          status: "ok",
          service: "RehabLens API",
        }, 200, cors);
      }

      if (url.pathname === "/auth/code" && request.method === "POST") {
        const body = await readJson(request);
        const result = await requestLoginCode(body.email, env);

        return jsonResponse(result, 200, cors);
      }

      if (url.pathname === "/auth/login" && request.method === "POST") {
        const body = await readJson(request);
        const result = await verifyLoginCode(
          body.email,
          body.code,
          env
        );

        return jsonResponse(result, 200, cors);
      }

      if (url.pathname === "/auth/me" && request.method === "GET") {
        const user = await getAuthenticatedUser(request, env);

        return jsonResponse({ user }, 200, cors);
      }

      if (url.pathname === "/auth/logout" && request.method === "POST") {
        const result = await logoutUser(request, env);

        return jsonResponse(result, 200, cors);
      }

      if (url.pathname === "/sessions" && request.method === "POST") {
        const user = await getAuthenticatedUser(request, env);
        const body = await readJson(request);
        const session = await createExerciseSession(user, body, env);

        return jsonResponse({ session }, 201, cors);
      }

      if (url.pathname === "/sessions" && request.method === "GET") {
        const user = await getAuthenticatedUser(request, env);
        const result = await listExerciseSessions(user, env, {
          limit: url.searchParams.get("limit"),
          offset: url.searchParams.get("offset"),
        });

        return jsonResponse(result, 200, cors);
      }

      if (url.pathname === "/sessions/summary" && request.method === "GET") {
        const user = await getAuthenticatedUser(request, env);
        const summary = await getExerciseSummary(user, env);

        return jsonResponse({ summary }, 200, cors);
      }

      return jsonResponse({ error: "Not found." }, 404, cors);
    } catch (error) {
      if (error instanceof AuthError) {
        return jsonResponse(
          { error: error.message },
          error.status,
          cors
        );
      }

      return jsonResponse(
        { error: "Internal server error." },
        500,
        cors
      );
    }
  },
};
