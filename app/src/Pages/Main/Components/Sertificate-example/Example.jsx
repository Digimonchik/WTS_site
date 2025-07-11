import React, { useRef, useEffect, useState } from "react";
import { Link } from "react-router-dom";

const Example = () => {
  const imageRef = useRef();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new window.IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { threshold: 0.2 }
    );
    if (imageRef.current) observer.observe(imageRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="example">
      <div
        ref={imageRef}
        className={`example__image${visible ? " visible" : ""}`}
      ></div>
      <div className="example__text">
        <p className="example__text_header">
          Наші <br />
          сертифікати
        </p>
        <Link
          className="button"
          style={{
            backgroundColor: " #844272",
            width: "330px",
            fontSize: "1.5rem",
            height: "60px",
            borderRadius: "50px",
            marginTop: "50px",
          }}
        >
          Перевірити сертифікат
        </Link>
      </div>
    </div>
  );
};

export default Example;
