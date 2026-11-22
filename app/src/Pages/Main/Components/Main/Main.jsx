import React from "react";
import About from "../About/About";
import Information from "../Information/Information";
import Levels from "../Levels/Levels";
import Example from "../Sertificate-example/Example";
import CoursesLink from "../Courses_link/CoursesLink";
import Socials from "../Socials/Socials";

const Main = () => {
  return (
    <div className="main">
      <About></About>
      <CoursesLink></CoursesLink>
      <Levels></Levels>
      <Information></Information>
      <Example></Example>
      <Socials></Socials>
    </div>
  );
};

export default Main;
