import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import { applyHead } from "./applyHead";
import { pageFor } from "./pages";

export default function PageHead() {
  const { pathname } = useLocation();

  useEffect(() => {
    applyHead(pageFor(pathname));
  }, [pathname]);

  return null;
}
