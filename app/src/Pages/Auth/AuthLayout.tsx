import { useState } from "react";
import { useSelector } from "react-redux";
import { Navigate, Outlet, useOutletContext } from "react-router-dom";

import type { RootState } from "../../store/ReduxStore";

import styles from "./Auth.module.scss";

export interface AuthFlow {
  setBusy: (busy: boolean) => void;
}

export const useAuthFlow = () => useOutletContext<AuthFlow>();

export default function AuthLayout() {
  const isAuth = useSelector((state: RootState) => state.auth.isAuth);
  const [busy, setBusy] = useState(false);

  if (isAuth && !busy) return <Navigate to="/cabinet" replace />;

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <Outlet context={{ setBusy } satisfies AuthFlow} />
      </div>
    </div>
  );
}
