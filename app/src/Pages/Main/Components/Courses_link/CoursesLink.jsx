import React, { useRef, useEffect, useState } from "react";
import { Link } from "react-router-dom";

const CoursesLink = () => {
  const blockRef = useRef();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new window.IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { threshold: 0.2 }
    );
    if (blockRef.current) observer.observe(blockRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={blockRef} className={`courses-link${visible ? " visible" : ""}`}>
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
