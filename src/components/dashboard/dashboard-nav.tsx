
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, Settings, Calculator } from "lucide-react";

import { useAuth } from "@/hooks/use-auth";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

export function DashboardNav() {
  const pathname = usePathname();
  const { user } = useAuth();

  const navItems = [
    { href: "/dashboard/overview", label: "Overview", icon: LayoutDashboard, tooltip: "Overview" },
    { href: "/dashboard/pqls", label: "Recent PQLs", icon: Users, tooltip: "Recent PQLs" },
    { href: "/dashboard/test-app", label: "Integration", icon: Calculator, tooltip: "Integration Guide" },
  ];

  if (user?.role === "Admin") {
    navItems.push({ href: "/dashboard/settings", label: "Settings", icon: Settings, tooltip: "Settings" });
  }

  return (
    <SidebarMenu>
      {navItems.map((item) => (
        <SidebarMenuItem key={item.href}>
          <SidebarMenuButton
            asChild
            isActive={pathname === item.href}
            tooltip={item.tooltip}
          >
            <Link href={item.href}>
              <item.icon />
              <span>{item.label}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
