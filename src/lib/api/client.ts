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

export function getApiUrl(endpoint: string): string {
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
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), requestTimeoutMs);

  try {
    return await fetch(getApiUrl(endpoint), {
      ...init,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
}
