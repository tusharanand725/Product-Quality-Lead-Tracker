
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { AppLogo } from "@/components/icons";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  useEffect(() => {
    // Automatically log in with a default admin user and redirect.
    // This bypasses the need for manual sign-in during development.
    login({ email: "admin@example.com", role: "Admin" });
    router.push("/dashboard/overview");
  }, [login, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <div className="flex flex-col items-center gap-4">
            <AppLogo className="h-10 w-10 animate-pulse text-primary" />
            <p className="text-muted-foreground">Redirecting to dashboard...</p>
        </div>
    </div>
  );
}
