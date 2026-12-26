import styles from "./editor-fallback.module.css";

export function EditorFallback() {
  return (
    <main id="main" tabIndex={-1} className={styles.fallback}>
      <p className={styles.status} role="status">
        Loading editor…
      </p>
    </main>
  );
}
