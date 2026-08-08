import React, { useEffect, useContext } from "react";

import Main from "./Pages/Main/Components/Main/Main";
import { Route, Routes } from "react-router";
import Courses from "./Pages/Courses/Courses";
// import PDFViewer from './CommonComponents/PDFViewer/PDFViewer';
import { observer } from "mobx-react";
import Articles from "./Pages/Articles/Articles";
import Tests from "./Pages/Tests/Tests";
import LoginForm from "./Pages/Login/LoginForm";
import AuthPage from "./Pages/Auth/AuthPage";
import RegistrationForm from "./Pages/Auth/Components/RegistrationPage/RegistrationForm";
import TestPage from "./Pages/Tests/TestPage/TestPage";
import CoursePage from "./Pages/Courses/CoursePage/CoursePage";
import Cabinet from "./Pages/Cabinet/Cabinet";
import AboutPage from "./Pages/About/AboutPage";
import { authContext } from ".";
import { useDispatch } from "react-redux";
import { fetchBalance } from "./store/ReduxStore/balanceSlice";
import PDFPage from "./Pages/CreatePDF/PDFPage";
import ArticleOne from "./Pages/Articles/Pages/ArticleOne";
import ArticleTwo from "./Pages/Articles/Pages/ArticleTwo";
import ArticleThree from "./Pages/Articles/Pages/ArticleThree";
import Certificates from "./Pages/Certificates/Certificates";
import Programs from "./Pages/Programs/Programs";
import LegalInfo from "./Pages/About/Components/LegalInfo/LegalInfo";
import Offer from "./Pages/About/Components/Offer/Offer";
import Payment from "./Pages/About/Components/Payment/Payment";
import AddCertificatePage from "./Pages/AddCertificate/AddCertificatePage";

function App() {
  const { authStore } = useContext(authContext);
  const dispatch = useDispatch();

  useEffect(() => {
    if (localStorage.getItem("token")) {
      const id = localStorage.getItem("user");
      dispatch(fetchBalance(id));
      authStore.checkAuth();
      authStore.setLoading(false);
    } else {
      authStore.setLoading(false);
    }
  }, [authStore.isAuth]);

  // useEffect(() => {
  //   if (authStore.isAuth) {
  //   const id = localStorage.getItem('user')
  //   balanceStore.getBalance(id)
  //   }
  //   return
  // },[])

  return (
    <div className="page">
      {authStore.isLoading ? (
        <div className="loading">загрузка...</div>
      ) : (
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
          <Route path="tests" element={<Tests />} />
          <Route path="createPdf" element={<PDFPage />}></Route>
          <Route path="auth" element={<AuthPage />}>
            <Route path="/auth/login" element={<LoginForm />} />
            <Route path="/auth/registration" element={<RegistrationForm />} />
          </Route>
          <Route path="/test/:id" element={<TestPage />}></Route>
          <Route path="/course/:id" element={<CoursePage></CoursePage>}></Route>
        </Routes>
      )}
    </div>
  );
}

export default observer(App);
