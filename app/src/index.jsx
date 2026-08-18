import React from "react";
import { useLocation } from "react-router-dom";
import { useLayoutEffect } from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { store } from "./store/ReduxStore";
import { Provider as ReduxProvider } from "react-redux";
import "./index.scss";
import { BrowserRouter } from "react-router-dom";

const Wrapper = ({ children }) => {
  const location = useLocation();

  useLayoutEffect(() => {
    document.documentElement.scrollTo(0, 0);
  }, [location.pathname]);

  return children;
};

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <ReduxProvider store={store}>
    <BrowserRouter>
      <Wrapper>
        <App />
      </Wrapper>
    </BrowserRouter>
  </ReduxProvider>
);
