/**
 * Small fetch helper:
 * - JSON in/out
 * - timeout
 * - consistent error messages
 */

export class HttpError extends Error {
  constructor(message, { status, data } = {}) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.data = data;
  }
}

export async function fetchJson(
  url,
  {
    method = "GET",
    headers,
    body,
    signal,
    timeoutMs = 20000,
    ...rest
  } = {}
) {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(headers || {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: signal || controller.signal,
      ...rest,
    });

    const text = await res.text();
    let data = null;

    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text;
    }

    if (!res.ok) {
      const msg =
        (data && (data.error || data.message || data.text)) ||
        `Request failed (${res.status})`;
      throw new HttpError(msg, { status: res.status, data });
    }

    return data;
  } finally {
    clearTimeout(t);
  }
}
