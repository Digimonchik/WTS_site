import React, { useEffect, lazy, Suspense } from "react";

import Main from "./Pages/Main/Components/Main/Main";
import { Route, Routes } from "react-router";
// import PDFViewer from './CommonComponents/PDFViewer/PDFViewer';
import LoginForm from "./Pages/Login/LoginForm";
import { useDispatch, useSelector } from "react-redux";
import { fetchBalance } from "./store/ReduxStore/balanceSlice";
import { checkAuth, setLoading } from "./store/ReduxStore/authSlice";

// Страницы грузятся по требованию: главная приходит в основном бандле,
// остальные (и тяжёлый @react-pdf/renderer) — отдельными чанками.
const Courses = lazy(() => import("./Pages/Courses/Courses"));
const Articles = lazy(() => import("./Pages/Articles/Articles"));
const Tests = lazy(() => import("./Pages/Tests/Tests"));
const AuthPage = lazy(() => import("./Pages/Auth/AuthPage"));
const RegistrationForm = lazy(() => import("./Pages/Auth/Components/RegistrationPage/RegistrationForm"));
const TestPage = lazy(() => import("./Pages/Tests/TestPage/TestPage"));
const CoursePage = lazy(() => import("./Pages/Courses/CoursePage/CoursePage"));
const Cabinet = lazy(() => import("./Pages/Cabinet/Cabinet"));
const AboutPage = lazy(() => import("./Pages/About/AboutPage"));
const PDFPage = lazy(() => import("./Pages/CreatePDF/PDFPage"));
const ArticleOne = lazy(() => import("./Pages/Articles/Pages/ArticleOne"));
const ArticleTwo = lazy(() => import("./Pages/Articles/Pages/ArticleTwo"));
const ArticleThree = lazy(() => import("./Pages/Articles/Pages/ArticleThree"));
const Certificates = lazy(() => import("./Pages/Certificates/Certificates"));
const Programs = lazy(() => import("./Pages/Programs/Programs"));
const LegalInfo = lazy(() => import("./Pages/About/Components/LegalInfo/LegalInfo"));
const Offer = lazy(() => import("./Pages/About/Components/Offer/Offer"));
const Payment = lazy(() => import("./Pages/About/Components/Payment/Payment"));
const AddCertificatePage = lazy(() => import("./Pages/AddCertificate/AddCertificatePage"));
const UiKitPage = lazy(() => import("./Pages/UiKit/UiKitPage"));

function App() {
  const dispatch = useDispatch();
  const isAuth = useSelector((state) => state.auth.isAuth);
  const isLoading = useSelector((state) => state.auth.isLoading);

  useEffect(() => {
    if (localStorage.getItem("token")) {
      const id = localStorage.getItem("user");
      dispatch(fetchBalance(id));
      dispatch(checkAuth());
      dispatch(setLoading(false));
    } else {
      dispatch(setLoading(false));
    }
  }, [isAuth]);

  return (
    <div className="page">
      {isLoading ? (
        <div className="loading">загрузка...</div>
      ) : (
        <Suspense fallback={<div className="loading">загрузка...</div>}>
        <Routes>
          <Route exact path="/" element={<Main />} />
          <Route path="courses" element={<Courses />} />
          <Route path="articles" element={<Articles />}></Route>
          <Route path="/articles/article-toxics" element={<ArticleThree />} />
          <Route path="/articles/article-basics" element={<ArticleOne />} />
          <Route path="/articles/article-advanced" element={<ArticleTwo />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="/about/legal-info" element={<LegalInfo />} />
          <Route path="/about/offer" element={<Offer></Offer>}></Route>
          <Route path="/about/payment" element={<Payment />} />
          <Route path="cabinet" element={<Cabinet />} />
          <Route path="programs" element={<Programs />} />
          {/* <Route path="/pdf/:filename" element={<PDFViewer />} /> */}
          <Route
            path="sertificates"
            element={<Certificates></Certificates>}
          ></Route>
          <Route
            path="/certificates/add"
            element={<AddCertificatePage></AddCertificatePage>}
          ></Route>
          <Route path="ui-kit" element={<UiKitPage />} />
          <Route path="tests" element={<Tests />} />
          <Route path="createPdf" element={<PDFPage />}></Route>
          <Route path="auth" element={<AuthPage />}>
            <Route path="/auth/login" element={<LoginForm />} />
            <Route path="/auth/registration" element={<RegistrationForm />} />
          </Route>
          <Route path="/test/:id" element={<TestPage />}></Route>
          <Route path="/course/:id" element={<CoursePage></CoursePage>}></Route>
        </Routes>
        </Suspense>
      )}
    </div>
  );
}

export default App;
