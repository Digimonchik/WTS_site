import styles from "./PageLoader.module.scss";

export interface PageLoaderProps {
  label: string;
  fullScreen?: boolean;
}

export function PageLoader({ label, fullScreen = false }: PageLoaderProps) {
  return (
    <div
      className={`${styles.loader} ${fullScreen ? styles.fullScreen : ""}`}
      role="status"
      aria-live="polite"
    >
      <span className={styles.spinner} aria-hidden="true" />
      <span className="visually-hidden">{label}</span>
    </div>
  );
}

export default PageLoader;
