import styles from "./entries.module.css";

export function EntriesFallback() {
  return (
    <div className={styles.fallback} role="status" aria-live="polite">
      <p className={styles.pageCount}>Opening your entries…</p>
    </div>
  );
}
