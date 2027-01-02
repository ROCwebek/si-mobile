const requestTimeoutMs = 10_000;

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// The backend never answered: no network, wrong address, not running or timeout
export class ConnectionError extends Error {
  constructor(cause: unknown, readonly timedOut = false) {
    super("Could not reach the backend.", { cause });
    this.name = "ConnectionError";
  }
}

function getApiUrl(endpoint: string): string {
  // Expo only inlines EXPO_PUBLIC_ variables read as process.env.NAME
  const apiUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

  if (!apiUrl) {
    throw new Error(
      "EXPO_PUBLIC_API_URL is not configured. Copy .env.example to .env.local.",
    );
  }

  return `${apiUrl.replace(/\/+$/, "")}/api/${endpoint}`;
}

// fetch against si-backend that gives up after 10 seconds instead of the
// platform's default (60 seconds on iOS), e.g. when the API URL is wrong
export async function apiFetch(
  endpoint: string,
  init: RequestInit = {},
): Promise<Response> {
  // Outside the try, so a missing EXPO_PUBLIC_API_URL isn't a ConnectionError
  const url = getApiUrl(endpoint);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), requestTimeoutMs);

  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
    });
  } catch (error) {
    // The error type differs between Expo's fetch and the browser's, so don't
    // check for it: fetch only rejects when there is no response
    throw new ConnectionError(error, controller.signal.aborted);
  } finally {
    clearTimeout(timeout);
  }
}

type ApiRequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  // Only for endpoints that need a logged-in user
  accessToken?: string;
  // Sent as JSON
  body?: unknown;
};

// Rejects with ApiError when the backend answers with an error status
export async function apiRequest(
  endpoint: string,
  { method = "GET", accessToken, body }: ApiRequestOptions = {},
): Promise<Response> {
  const response = await apiFetch(endpoint, {
    method,
    headers: {
      ...(body !== undefined && { "Content-Type": "application/json" }),
      ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (!response.ok) {
    throw new ApiError(
      response.status,
      `${method} ${endpoint} failed (HTTP ${response.status}).`,
    );
  }

  return response;
}
