"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "./sidebar";
import { cn } from "@/lib/utils";

export function MobileNav() {
  const pathname = usePathname();
  // Pick the most-used 5 items for bottom nav
  const items = NAV_ITEMS.filter((i) =>
    ["/dashboard", "/tasks", "/planner", "/notes", "/settings"].includes(i.href),
  );
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-card md:hidden">
      <ul className="flex">
        {items.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
