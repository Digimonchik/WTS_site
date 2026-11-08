import { useCallback } from "react";
import { useSelector } from "react-redux";

import type { RootState } from "../store/ReduxStore";
import { TEXTS } from "./texts";
import type { TextKey } from "./texts";

export function useText(key: TextKey): string {
  const override = useSelector(
    (state: RootState) => state.content.overrides[key]
  );
  return override ?? TEXTS[key].value;
}

export function useTexts() {
  const overrides = useSelector((state: RootState) => state.content.overrides);
  return useCallback(
    (key: TextKey) => overrides[key] ?? TEXTS[key].value,
    [overrides]
  );
}
