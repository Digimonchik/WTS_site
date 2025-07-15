import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const Example = () => {
  return (
    <div className="example">
      <motion.div
        className="example__image"
        initial={{ opacity: 0, x: -80 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.8, ease: "linear" }}
      ></motion.div>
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
