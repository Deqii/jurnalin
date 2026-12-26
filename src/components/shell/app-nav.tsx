"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HomeIcon, ListIcon, SlidersIcon } from "@/components/ui";
import styles from "./app-shell.module.css";

const NAV_ITEMS = [
  { href: "/home", label: "Home", Icon: HomeIcon },
  { href: "/entries", label: "Entries", Icon: ListIcon },
  { href: "/settings", label: "Settings", Icon: SlidersIcon },
] as const;

export function AppNav() {
  const pathname = usePathname();

  return (
    <nav className={styles.nav} aria-label="Primary">
      {NAV_ITEMS.map(({ href, label, Icon }) => {
        const isActive = pathname === href || pathname.startsWith(`${href}/`);

        return (
          <Link
            key={href}
            href={href}
            className={styles.navLink}
            aria-current={isActive ? "page" : undefined}
          >
            <Icon size={18} />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
