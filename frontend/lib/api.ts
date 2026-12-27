import { Capacitor } from "@capacitor/core";
const native = Capacitor.isNativePlatform();
export const API = native
  ? (process.env.NEXT_PUBLIC_MOBILE_API ?? "https://perklyad.pages.dev/api")
  : (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api");
export type User = {
  id: number;
  demo?: boolean;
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
  if (typeof auth === "string" && auth.startsWith("demo:")) {
    return (await import("./demo")).demoRequest(auth, path, options) as T;
  }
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

type Credentials = {
  email: string;
  password: string;
  name?: string;
  role?: string;
};
export async function authenticate(
  action: "register" | "login",
  input: Credentials,
): Promise<{ user: User; access_token: string }> {
  const email = input.email.trim().toLowerCase();
  if (
    !API.includes("localhost") &&
    /^(customer|advertiser|admin)@perkly\.demo$/.test(email)
  ) {
    if (action === "register")
      throw new Error(
        "Use your own email to register, or log in to try the demo.",
      );
    return (await import("./demo")).demoLogin(email, input.password);
  }
  const response = await fetch(API + "/auth/" + action, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...input, email }),
  });
  const data = await response.json();
  if (!response.ok)
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : "Check your details and try again.",
    );
  if (!data.user || !data.access_token)
    throw new Error("Could not establish a session.");
  return data;
}
