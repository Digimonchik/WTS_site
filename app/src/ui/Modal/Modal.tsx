import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";

import { CheckIcon, CloseIcon } from "../../assets/icons";

import styles from "./Modal.module.scss";

export type ModalTone = "loading" | "success" | "error" | "info";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children?: ReactNode;
  tone?: ModalTone;
  closeLabel?: string;
  dismissible?: boolean;
  autoCloseMs?: number;
  autoCloseText?: (secondsLeft: number) => string;
  actions?: ReactNode;
  onAfterClose?: () => void;
}

const cx = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

export function Modal({
  open,
  onClose,
  title,
  children,
  tone = "info",
  closeLabel = "Закрити",
  dismissible = true,
  autoCloseMs,
  autoCloseText,
  actions,
  onAfterClose,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const bodyId = useId();
  const [secondsLeft, setSecondsLeft] = useState(0);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const onAfterCloseRef = useRef(onAfterClose);
  onAfterCloseRef.current = onAfterClose;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) {
      dialog.close();
      onAfterCloseRef.current?.();
    }
  }, [open]);

  useEffect(() => {
    if (!open || !autoCloseMs) return;
    const startedAt = Date.now();
    setSecondsLeft(Math.ceil(autoCloseMs / 1000));
    const tick = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((autoCloseMs - (Date.now() - startedAt)) / 1000));
      setSecondsLeft(left);
    }, 250);
    const done = window.setTimeout(() => onCloseRef.current(), autoCloseMs);
    return () => {
      window.clearInterval(tick);
      window.clearTimeout(done);
    };
  }, [open, autoCloseMs]);

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      aria-describedby={children ? bodyId : undefined}
      aria-busy={tone === "loading" || undefined}
      onCancel={(event) => {
        event.preventDefault();
        if (dismissible) onClose();
      }}
      onClick={(event) => {
        if (dismissible && event.target === event.currentTarget) onClose();
      }}
    >
      <div className={styles.panel}>
        {dismissible ? (
          <button type="button" className={styles.close} onClick={onClose} aria-label={closeLabel}>
            <CloseIcon />
          </button>
        ) : null}

        <span className={cx(styles.badge, styles[tone])} aria-hidden="true">
          {tone === "loading" ? <span className={styles.spinner} /> : null}
          {tone === "success" ? <CheckIcon /> : null}
          {tone === "error" ? <span className={styles.mark}>!</span> : null}
          {tone === "info" ? <span className={styles.mark}>i</span> : null}
        </span>

        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>

        {children ? (
          <div id={bodyId} className={styles.body} role={tone === "loading" ? "status" : undefined}>
            {children}
          </div>
        ) : null}

        {actions ? <div className={styles.actions}>{actions}</div> : null}

        {autoCloseMs && autoCloseText && secondsLeft > 0 ? (
          <p className={styles.auto}>{autoCloseText(secondsLeft)}</p>
        ) : null}
      </div>
    </dialog>
  );
}

export default Modal;
