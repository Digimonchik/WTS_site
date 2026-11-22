import { Outlet } from "react-router-dom";

export default function LegacyFrame() {
  return (
    <div className="page">
      <Outlet />
    </div>
  );
}
