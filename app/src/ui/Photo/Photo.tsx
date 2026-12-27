import type { ComponentProps } from "react";

import styles from "./Photo.module.scss";

interface PhotoProps extends ComponentProps<"img"> {
  mobileSrcSet: string;
}

export default function Photo({ mobileSrcSet, alt = "", ...rest }: PhotoProps) {
  return (
    <picture className={styles.picture}>
      <source media="(max-width: 767.98px)" srcSet={mobileSrcSet} sizes="100vw" />
      <img alt={alt} decoding="async" {...rest} />
    </picture>
  );
}
