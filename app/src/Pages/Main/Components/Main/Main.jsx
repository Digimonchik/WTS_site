import React from "react";
import Header from "../Header/Header";
import About from "../About/About";
import Information from "../Information/Information";
// Carousel.jsx целиком закомментирован и ничего не экспортирует.
// CRA/webpack отдавал undefined и молчал, Vite в дев-режиме падает
// на нативных ES-модулях. Использование ниже тоже закомментировано.
// import Carousel from "../Carousel/Carousel";
import Tests from "../Tests-main/Tests";
import Footer from "../Footer/Footer";
import Levels from "../Levels/Levels";
import Example from "../Sertificate-example/Example";
import CoursesLink from "../Courses_link/CoursesLink";
import Socials from "../Socials/Socials";

const Main = () => {
  return (
    <div className="main">
      <Header></Header>
      <About></About>
      <CoursesLink></CoursesLink>
      <Levels></Levels>
      <Information></Information>
      <Example></Example>
      <Socials></Socials>
      {/* <Carousel></Carousel> */}
      {/* <Tests></Tests> */}
      <Footer></Footer>
    </div>
  );
};

export default Main;
