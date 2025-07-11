import React from "react";
import { Link } from "react-router-dom";

const CoursesLink = () => {
  return (
    <div className="courses-link">
      <h1 className="courses-link__header">
        ШИРОКИЙ СПЕКТР КУРСІВ ПІДВИЩЕННЯ КВАЛІФІКАЦІЇ
      </h1>
      <Link className=" courses-link__button button" to="/courses">
        <div>Переглянути</div>
      </Link>
    </div>
  );
};

export default CoursesLink;
