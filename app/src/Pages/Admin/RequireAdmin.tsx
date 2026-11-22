import { useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router-dom";

import type { RootState } from "../../store/ReduxStore";
import AdminLayout from "./AdminLayout";
import styles from "./AdminLayout.module.scss";

export default function RequireAdmin() {
  const location = useLocation();
  const { isAuth, checked, role } = useSelector((state: RootState) => state.auth);
  const hasToken = Boolean(localStorage.getItem("token"));

  if (!hasToken && !isAuth) {
    return <Navigate to="/auth/login" replace state={{ from: location.pathname }} />;
  }

  if (!checked) {
    return (
      <AdminLayout>
        <p className={styles.state}>Перевіряємо доступ…</p>
      </AdminLayout>
    );
  }

  if (!isAuth) {
    return <Navigate to="/auth/login" replace state={{ from: location.pathname }} />;
  }

  if (role !== "admin") {
    return (
      <AdminLayout>
        <p className={styles.state}>Цей розділ доступний лише адміністраторам.</p>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <Outlet />
    </AdminLayout>
  );
}
