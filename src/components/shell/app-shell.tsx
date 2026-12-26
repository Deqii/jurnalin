import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { SignOutButton } from "@/components/auth";
import { BrandIcon, PlusIcon } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";
import { AppNav } from "./app-nav";
import styles from "./app-shell.module.css";

interface ShellIdentity {
  displayName: string;
  initial: string;
}

async function getShellIdentity(): Promise<ShellIdentity> {
  let userId: string | null = null;
  let email: string | null = null;
  let displayName: string | null = null;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();

    if (error) {
      console.error("[shell] Unable to verify session:", error.message);
    }

    userId = data.user?.id ?? null;
    email = data.user?.email ?? null;

    if (userId) {
      const profileResult = await supabase
        .from("profiles")
        .select("display_name")
        .eq("id", userId)
        .maybeSingle();

      if (profileResult.error) {
        console.error(
          "[shell] Unable to load profile:",
          profileResult.error.message,
        );
      }

      displayName = profileResult.data?.display_name ?? null;
    }
  } catch (error) {
    console.error(
      "[shell] Unable to load shell identity:",
      error instanceof Error ? error.message : error,
    );
  }

  if (!userId) {
    redirect("/login");
  }

  const resolvedName =
    displayName?.trim() || email?.split("@")[0] || "Journal keeper";

  return {
    displayName: resolvedName,
    initial: resolvedName.charAt(0).toUpperCase() || "L",
  };
}

export interface AppShellProps {
  children: ReactNode;
}

export async function AppShell({ children }: AppShellProps) {
  const { displayName, initial } = await getShellIdentity();

  return (
    <>
      <a className={styles.skipLink} href="#main">
        Skip to main content
      </a>

      <div className={styles.app}>
        <header className={styles.sidebar}>
          <Link className={styles.brand} href="/home" aria-label="Lembar home">
            <span className={styles.brandMark}>
              <BrandIcon size={20} />
            </span>
            <span className={styles.brandName}>Lembar</span>
          </Link>

          <Link
            className={styles.writeButton}
            href="/editor"
            aria-label="Write entry"
          >
            <PlusIcon size={18} />
            <span className={styles.writeLabel}>Write entry</span>
          </Link>

          <AppNav />

          <div className={styles.user}>
            <span className={styles.avatar} aria-hidden="true">
              {initial}
            </span>
            <div className={styles.userMeta}>
              <span className={styles.userName}>{displayName}</span>
              <SignOutButton className={styles.signOut}>Sign out</SignOutButton>
            </div>
          </div>
        </header>

        <main id="main" tabIndex={-1} className={styles.main}>
          {children}
        </main>
      </div>
    </>
  );
}
