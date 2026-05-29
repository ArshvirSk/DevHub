"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";

import Logo from "@/components/ui/logo";
import { cn } from "@/lib/utils";

type SidebarItem = {
  href: string;
  icon: ComponentType<{ className?: string }>;
  label: string;
};

export default function Sidebar({ items }: { items: SidebarItem[] }) {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 hidden h-full w-64 border-r border-zinc-900 bg-[#0b0b0d] p-4 lg:block">
      <div className="mb-6 flex items-center gap-3">
        <div style={{ width: 32, height: 32 }}>
          <Logo />
        </div>
        <span className="font-mono text-lg font-bold text-zinc-100">DevHub</span>
      </div>

      <nav className="space-y-1">
        {items.map((item) => {
          const isActive = pathname?.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-mono transition-colors",
                isActive
                  ? "bg-zinc-800 text-white"
                  : "text-zinc-400 hover:bg-zinc-900 hover:text-white",
              )}
            >
              <item.icon className="h-4 w-4" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
