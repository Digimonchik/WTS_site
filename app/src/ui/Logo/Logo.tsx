import styles from "./Logo.module.scss";

export const logoClassName = styles.logo ?? "";

export function logoLabel(mark: string, word: string): string {
  return `${mark} ${word} — головна`;
}

export function LogoText({ mark, word }: { mark: string; word: string }) {
  return (
    <>
      <span className={styles.mark}>{mark}</span>
      <span className={styles.word}>{word}</span>
    </>
  );
}
