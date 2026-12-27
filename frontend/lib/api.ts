import { Capacitor } from "@capacitor/core";
const native = Capacitor.isNativePlatform();
export const API = native
  ? (process.env.NEXT_PUBLIC_MOBILE_API ?? "https://perklyad.pages.dev/api")
  : (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api");
export type User = {
  id: number;
  email: string;
  name: string;
  role: "customer" | "advertiser" | "admin";
};

const key = "perkly_token";
const storage = () => import("@aparajita/capacitor-secure-storage");
export async function token() {
  return native
    ? await (await storage()).SecureStorage.get(key)
    : localStorage.getItem(key);
}
export async function saveToken(value: string) {
  if (native) await (await storage()).SecureStorage.set(key, value);
  else localStorage.setItem(key, value);
}
export async function clearToken() {
  if (native) await (await storage()).SecureStorage.remove(key);
  else localStorage.removeItem(key);
}

export async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");
  const auth = await token();
  if (auth) headers.set("Authorization", `Bearer ${auth}`);
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });
  if (!response.ok) {
    if (response.status === 401) await clearToken();
    const body = await response.json().catch(() => ({}));
    throw new Error(body.detail ?? `Request failed (${response.status})`);
  }
  return response.json();
}
