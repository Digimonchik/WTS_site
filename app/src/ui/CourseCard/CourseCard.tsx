import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import Button, { buttonClassName } from "../Button/Button";
import styles from "./CourseCard.module.scss";

export type CourseLevel = "one" | "two" | "three";

export interface CourseCardProps {
  level?: CourseLevel;
  eyebrow: ReactNode;
  category: ReactNode;
  title: ReactNode;
  icon?: ReactNode;
  details?: ReactNode;
  actionLabel?: ReactNode;
  actionIcon?: ReactNode;
  actionHref?: string;
  actionTo?: string;
  actionNewTabLabel?: string;
  onAction?: () => void;
  className?: string;
}

const LEVEL_CLASS: Record<CourseLevel, string> = {
  one: styles.levelOne,
  two: styles.levelTwo,
  three: styles.levelThree,
};

const cx = (...parts: Array<string | false | undefined>) =>
  parts.filter(Boolean).join(" ");

export function CourseCard({
  level = "one",
  eyebrow,
  category,
  title,
  icon,
  details,
  actionLabel,
  actionIcon,
  actionHref,
  actionTo,
  actionNewTabLabel,
  onAction,
  className,
}: CourseCardProps) {
  const iconNode = actionIcon ? (
    <span className={styles.actionIcon} aria-hidden="true">
      {actionIcon}
    </span>
  ) : null;

  return (
    <article className={cx(styles.card, Boolean(actionTo) && styles.linked, className)}>
      <div className={cx(styles.header, LEVEL_CLASS[level])}>
        <span className={styles.eyebrow}>{eyebrow}</span>
        <span className={styles.category}>{category}</span>
        {icon ? (
          <span className={styles.icon} aria-hidden="true">
            {icon}
          </span>
        ) : null}
      </div>

      <div className={styles.body}>
        <div className={styles.text}>
          <h3 className={styles.title}>{title}</h3>
          {details ? <div className={styles.details}>{details}</div> : null}
        </div>
        {!actionLabel ? null : actionTo ? (
          <Link
            to={actionTo}
            className={cx(
              buttonClassName({ variant: "secondary", size: "lg", fullWidth: true }),
              styles.action,
              styles.stretched
            )}
          >
            {actionLabel}
            {iconNode}
          </Link>
        ) : actionHref ? (
          <a
            href={actionHref}
            target="_blank"
            rel="noopener noreferrer"
            className={cx(
              buttonClassName({ variant: "secondary", size: "lg", fullWidth: true }),
              styles.action
            )}
          >
            {actionLabel}
            {actionNewTabLabel ? (
              <span className="visually-hidden">{actionNewTabLabel}</span>
            ) : null}
            {iconNode}
          </a>
        ) : (
          <Button
            variant="secondary"
            size="lg"
            fullWidth
            onClick={onAction}
            className={styles.action}
          >
            {actionLabel}
            {iconNode}
          </Button>
        )}
      </div>
    </article>
  );
}

export default CourseCard;
