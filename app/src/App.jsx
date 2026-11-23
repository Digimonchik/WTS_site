import React, { useEffect, lazy, Suspense } from "react";

import HomePage from "./Pages/Home/HomePage";
import { Navigate, Route, Routes } from "react-router";
import LoginForm from "./Pages/Login/LoginForm";
import SiteLayout from "./layouts/SiteLayout";
import LegacyFrame from "./layouts/LegacyFrame";
import PageLoader from "./ui/PageLoader/PageLoader";
import { TEXTS } from "./content/texts";
import { useDispatch, useSelector } from "react-redux";
import { fetchBalance } from "./store/ReduxStore/balanceSlice";
import { checkAuth, setLoading } from "./store/ReduxStore/authSlice";
import { fetchContent } from "./store/ReduxStore/contentSlice";

const Courses = lazy(() => import("./Pages/Courses/Courses"));
const LibraryPage = lazy(() => import("./Pages/Library/LibraryPage"));
const Tests = lazy(() => import("./Pages/Tests/Tests"));
const AuthPage = lazy(() => import("./Pages/Auth/AuthPage"));
const RegistrationForm = lazy(() => import("./Pages/Auth/Components/RegistrationPage/RegistrationForm"));
const TestPage = lazy(() => import("./Pages/Tests/TestPage/TestPage"));
const CoursePage = lazy(() => import("./Pages/Courses/CoursePage/CoursePage"));
const Cabinet = lazy(() => import("./Pages/Cabinet/Cabinet"));
const AboutPage = lazy(() => import("./Pages/About/AboutPage"));
const PDFPage = lazy(() => import("./Pages/CreatePDF/PDFPage"));
const HaccpBasics = lazy(() => import("./Pages/Library/articles/HaccpBasics"));
const HaccpAdvanced = lazy(() => import("./Pages/Library/articles/HaccpAdvanced"));
const Toxics = lazy(() => import("./Pages/Library/articles/Toxics"));
const CertificateCheckPage = lazy(() => import("./Pages/Certificates/CertificateCheckPage"));
const Programs = lazy(() => import("./Pages/Programs/Programs"));
const LegalInfoPage = lazy(() => import("./Pages/Legal/LegalInfoPage"));
const OfferPage = lazy(() => import("./Pages/Legal/OfferPage"));
const PaymentPage = lazy(() => import("./Pages/Legal/PaymentPage"));
const UiKitPage = lazy(() => import("./Pages/UiKit/UiKitPage"));
const RequireAdmin = lazy(() => import("./Pages/Admin/RequireAdmin"));
const AdminContentPage = lazy(() => import("./Pages/Admin/AdminContentPage"));
const AdminCertificatesPage = lazy(() => import("./Pages/Admin/AdminCertificatesPage"));
const AdminCoursesPage = lazy(() => import("./Pages/Admin/AdminCoursesPage"));
const NotFoundPage = lazy(() => import("./Pages/NotFound/NotFoundPage"));

function App() {
  const dispatch = useDispatch();
  const isAuth = useSelector((state) => state.auth.isAuth);
  const isLoading = useSelector((state) => state.auth.isLoading);

  useEffect(() => {
    dispatch(fetchContent());
  }, [dispatch]);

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

  if (isLoading) {
    return <PageLoader label={TEXTS["general.loading"].value} fullScreen />;
  }

  return (
    <Suspense fallback={<PageLoader label={TEXTS["general.loading"].value} fullScreen />}>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="articles" element={<LibraryPage />} />
          <Route path="articles/article-basics" element={<HaccpBasics />} />
          <Route path="articles/article-advanced" element={<HaccpAdvanced />} />
          <Route path="articles/article-toxics" element={<Toxics />} />
          <Route path="sertificates" element={<CertificateCheckPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="about/legal-info" element={<LegalInfoPage />} />
          <Route path="about/offer" element={<OfferPage />} />
          <Route path="about/payment" element={<PaymentPage />} />
          <Route element={<LegacyFrame />}>
            <Route path="courses" element={<Courses />} />
            <Route path="course/:id" element={<CoursePage />} />
            <Route path="programs" element={<Programs />} />
            <Route path="cabinet" element={<Cabinet />} />
            <Route path="tests" element={<Tests />} />
            <Route path="test/:id" element={<TestPage />} />
            <Route path="createPdf" element={<PDFPage />} />
            <Route path="auth" element={<AuthPage />}>
              <Route path="login" element={<LoginForm />} />
              <Route path="registration" element={<RegistrationForm />} />
            </Route>
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route path="certificates/add" element={<Navigate to="/admin/certificates" replace />} />
        <Route path="ui-kit" element={<UiKitPage />} />
        <Route path="admin" element={<RequireAdmin />}>
          <Route index element={<Navigate to="certificates" replace />} />
          <Route path="certificates" element={<AdminCertificatesPage />} />
          <Route path="courses" element={<AdminCoursesPage />} />
          <Route path="content" element={<AdminContentPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default App;
