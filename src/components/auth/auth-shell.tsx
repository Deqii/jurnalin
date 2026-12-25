import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  BrandIcon,
  CloudCheckIcon,
  DownloadIcon,
  LeafIcon,
  LockIcon,
} from "@/components/ui";
import styles from "./auth-shell.module.css";

export const TODAYS_PROMPT = "What is one thing you want to let go of today?";

const DEFAULT_FOOTNOTE =
  "Your entries are private and only visible after you sign in.";

export interface AuthShellSwitch {
  href: string;
  prompt: string;
  label: string;
}

export interface AuthShellProps {
  title: string;
  subtitle?: string;
  children?: ReactNode;
  switchLink?: AuthShellSwitch;
  footnote?: string;
}

export function AuthShell({
  title,
  subtitle,
  children,
  switchLink,
  footnote = DEFAULT_FOOTNOTE,
}: AuthShellProps) {
  return (
    <>
      <a className={styles.skipLink} href="#main">
        Skip to main content
      </a>

      <div className={styles.shell}>
        <main id="main" tabIndex={-1} className={styles.main}>
          <div className={styles.brand}>
            <span className={styles.brandMark}>
              <BrandIcon size={20} />
            </span>
            <span className={styles.brandName}>Lembar</span>
          </div>

          <div className={styles.card}>
            <div>
              <h1 className={styles.title}>{title}</h1>
              {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
            </div>

            {children}

            {switchLink ? (
              <p className={styles.switch}>
                {switchLink.prompt}{" "}
                <Link className={styles.switchLink} href={switchLink.href}>
                  {switchLink.label}
                </Link>
              </p>
            ) : null}
          </div>

          <p className={styles.footnote}>
            <LockIcon size={14} />
            <span>{footnote}</span>
          </p>
        </main>

        <aside className={styles.aside} aria-label="About Lembar">
          <Image
            className={styles.hero}
            src="/hero-desk.png"
            alt=""
            width={592}
            height={260}
            sizes="(max-width: 900px) calc(100vw - 48px), 592px"
          />

          <div className={styles.promptBlock}>
            <p className={styles.eyebrow}>Today&apos;s prompt</p>
            <p className={styles.prompt}>{TODAYS_PROMPT}</p>
          </div>

          <ul className={styles.benefits}>
            <li className={styles.benefit}>
              <span className={styles.benefitIcon}>
                <CloudCheckIcon />
              </span>
              <p>
                <strong>Saved automatically.</strong> Your writing is safe as
                you type.
              </p>
            </li>
            <li className={styles.benefit}>
              <span className={styles.benefitIcon}>
                <DownloadIcon />
              </span>
              <p>
                <strong>Export anytime.</strong> Download all entries as
                Markdown or JSON.
              </p>
            </li>
            <li className={styles.benefit}>
              <span className={styles.benefitIcon}>
                <LeafIcon />
              </span>
              <p>
                <strong>No streak pressure.</strong> Write whenever you want;
                skipping a day is never punished.
              </p>
            </li>
          </ul>
        </aside>
      </div>
    </>
  );
}
