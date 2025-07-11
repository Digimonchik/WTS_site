import React from "react";
import { Link } from "react-router-dom";

const Example = () => {
  return (
    <div className="example">
      <div className="example__image"></div>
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
