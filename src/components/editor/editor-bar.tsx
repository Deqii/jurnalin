import Link from "next/link";
import { ArrowLeftIcon, Button, CheckIcon } from "@/components/ui";
import styles from "./editor-bar.module.css";

export const EDITOR_FORM_ID = "editor";

export interface EditorBarProps {
  backHref?: string;
  formId?: string;
  statusLabel?: string;
}

export function EditorBar({
  backHref = "/home",
  formId = EDITOR_FORM_ID,
  statusLabel = "Draft saved automatically",
}: EditorBarProps) {
  return (
    <header className={styles.bar}>
      <Link className={styles.backLink} href={backHref}>
        <ArrowLeftIcon size={18} />
        <span>Home</span>
      </Link>

      <div className={styles.right}>
        <p className={styles.status} role="status" aria-live="polite">
          <CheckIcon className={styles.statusIcon} size={16} />
          <span>{statusLabel}</span>
        </p>
        <Button type="submit" form={formId} size="sm">
          Save entry
        </Button>
      </div>
    </header>
  );
}
