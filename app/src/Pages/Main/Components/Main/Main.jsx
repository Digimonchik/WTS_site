import React from "react";
import Information from "../Information/Information";
import Levels from "../Levels/Levels";
import Example from "../Sertificate-example/Example";
import CoursesLink from "../Courses_link/CoursesLink";
import Socials from "../Socials/Socials";

const Main = () => {
  return (
    <div className="main">
      <CoursesLink></CoursesLink>
      <Levels></Levels>
      <Information></Information>
      <Example></Example>
      <Socials></Socials>
    </div>
  );
};

export default Main;
