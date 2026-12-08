import { cookies } from "next/headers";
import { getDemoData } from "./demo-data";

const API_URL = process.env.API_URL ?? "http://localhost:3000/api/v1";

export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const cookieStore = await cookies();

  if (cookieStore.get("demo")?.value === "true") {
    if ((init?.method ?? "GET").toUpperCase() !== "GET") {
      throw new Error("Demo mode is read-only. Create an account to save changes.");
    }
    return getDemoData(path) as T;
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(init?.headers ?? {}),
      cookie: cookieStore.toString(),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(`API ${response.status}: ${body}`);
  }

  return response.json();
}
