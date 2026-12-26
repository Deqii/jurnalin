import styles from "./home.module.css";

export function HomeFallback() {
  return (
    <div className={styles.fallback} role="status" aria-live="polite">
      <p className={styles.metaDate}>Opening your journal…</p>
    </div>
  );
}
