"use client";
import { createContext, useContext, useRef, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  saveToken,
  API,
  clearToken,
  token,
  request,
  type User,
} from "@/lib/api";
type Auth = {
  user: User | null;
  loading: boolean;
  signIn: (session: { user: User; access_token: string }) => Promise<void>;
  logout: () => void;
};
const Context = createContext<Auth>({
  user: null,
  loading: true,
  signIn: async () => {},
  logout: () => {},
});
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const version = useRef(0);
  const signIn: Auth["signIn"] = async (session) => {
    await saveToken(session.access_token);
    version.current++;
    setUser(session.user);
    setLoading(false);
  };
  const refresh = async () => {
    const start = version.current;
    try {
      const profile = (await token()) ? await request<User>("/auth/me") : null;
      if (start === version.current) setUser(profile);
    } catch {
      if (start === version.current) setUser(null);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void refresh();
  }, []);
  const logout = async () => {
    version.current++;
    const current = await token();
    await clearToken();
    setUser(null);
    if (
      typeof current === "string" &&
      !current.startsWith("demo:") &&
      !API.includes("localhost")
    )
      void fetch(API + "/auth/logout", {
        method: "POST",
        headers: { Authorization: "Bearer " + current },
      }).catch(() => {});
  };
  return (
    <Context.Provider value={{ user, loading, signIn, logout }}>
      {children}
    </Context.Provider>
  );
}
export function useAuth() {
  return useContext(Context);
}
export function Protected({
  children,
  roles,
}: {
  children: React.ReactNode;
  roles?: string[];
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (!loading && !user) router.replace("/login");
    else if (!loading && user && roles && !roles.includes(user.role))
      router.replace("/dashboard");
  }, [user, loading, roles, router]);
  if (loading || !user)
    return (
      <div className="grid min-h-screen place-items-center text-sm text-slate-500">
        Loading Perkly…
      </div>
    );
  return children;
}
