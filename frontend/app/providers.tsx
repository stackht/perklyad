"use client";
import MobileShell from "./MobileShell";

import { AuthProvider } from "./auth";
export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <MobileShell />
      {children}
    </AuthProvider>
  );
}
