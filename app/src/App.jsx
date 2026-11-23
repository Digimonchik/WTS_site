import React, { useEffect, lazy, Suspense } from "react";

import HomePage from "./Pages/Home/HomePage";
import { Navigate, Route, Routes } from "react-router";
import SiteLayout from "./layouts/SiteLayout";
import LegacyFrame from "./layouts/LegacyFrame";
import PageLoader from "./ui/PageLoader/PageLoader";
import { TEXTS } from "./content/texts";
import { useDispatch, useSelector } from "react-redux";
import { fetchBalance } from "./store/ReduxStore/balanceSlice";
import { checkAuth, setLoading } from "./store/ReduxStore/authSlice";
import { fetchContent } from "./store/ReduxStore/contentSlice";

const CoursesPage = lazy(() => import("./Pages/Courses/CoursesPage"));
const LibraryPage = lazy(() => import("./Pages/Library/LibraryPage"));
const Tests = lazy(() => import("./Pages/Tests/Tests"));
const AuthLayout = lazy(() => import("./Pages/Auth/AuthLayout"));
const LoginPage = lazy(() => import("./Pages/Auth/LoginPage"));
const RegisterPage = lazy(() => import("./Pages/Auth/RegisterPage"));
const TestPage = lazy(() => import("./Pages/Tests/TestPage/TestPage"));
const CabinetLayout = lazy(() => import("./Pages/Cabinet/CabinetLayout"));
const ProfileSection = lazy(() => import("./Pages/Cabinet/ProfileSection"));
const CoursesSection = lazy(() => import("./Pages/Cabinet/CoursesSection"));
const CertificatesSection = lazy(() => import("./Pages/Cabinet/CertificatesSection"));
const AboutPage = lazy(() => import("./Pages/About/AboutPage"));
const PDFPage = lazy(() => import("./Pages/CreatePDF/PDFPage"));
const HaccpBasics = lazy(() => import("./Pages/Library/articles/HaccpBasics"));
const HaccpAdvanced = lazy(() => import("./Pages/Library/articles/HaccpAdvanced"));
const Toxics = lazy(() => import("./Pages/Library/articles/Toxics"));
const CertificateCheckPage = lazy(() => import("./Pages/Certificates/CertificateCheckPage"));
const ProgramsPage = lazy(() => import("./Pages/Programs/ProgramsPage"));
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
          <Route path="courses" element={<CoursesPage />} />
          <Route path="programs" element={<ProgramsPage />} />
          <Route path="cabinet" element={<CabinetLayout />}>
            <Route index element={<ProfileSection />} />
            <Route path="courses" element={<CoursesSection />} />
            <Route path="certificates" element={<CertificatesSection />} />
          </Route>
          <Route path="auth" element={<AuthLayout />}>
            <Route index element={<Navigate to="login" replace />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="registration" element={<RegisterPage />} />
          </Route>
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
            <Route path="tests" element={<Tests />} />
            <Route path="test/:id" element={<TestPage />} />
            <Route path="createPdf" element={<PDFPage />} />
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
