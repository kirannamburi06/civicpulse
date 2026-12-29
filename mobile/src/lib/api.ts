const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_URL ??
  "http://localhost:8000/api/v1"
).replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string
): Promise<T> {
  const headers = new Headers(options.headers);

  headers.set("Accept", "application/json");

  if (options.body) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      "Unable to connect to the server. Check your network.",
      0
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      data?.error?.message ??
        `Request failed (${response.status})`,
      response.status
    );
  }

  if (data === null) {
    throw new ApiError("Invalid server response.", response.status);
  }

  return data as T;
}

export async function apiGet<T>(
  path: string,
  token?: string
): Promise<T> {
  return apiRequest<T>(path, { method: "GET" }, token);
}

export async function checkApiHealth(): Promise<{
  status: string;
}> {
  return apiGet<{ status: string }>("/health");
}