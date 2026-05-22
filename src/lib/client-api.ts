"use client";

function csrfFromCookie() {
  return document.cookie
    .split("; ")
    .find((row) => row.startsWith("ovtus_csrf="))
    ?.split("=")[1];
}

async function getCsrfToken() {
  const existing = csrfFromCookie();
  if (existing) return existing;
  const response = await fetch("/api/csrf", { cache: "no-store" });
  const payload = await response.json();
  return payload?.data?.token ?? csrfFromCookie() ?? "";
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const csrfToken = await getCsrfToken();
  const response = await fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "x-csrf-token": csrfToken,
      ...(init?.headers ?? {})
    }
  });
  const payload = await response.json();
  if (!response.ok || !payload.ok) {
    throw new Error(payload.error ?? "Request failed");
  }
  return payload.data as T;
}
