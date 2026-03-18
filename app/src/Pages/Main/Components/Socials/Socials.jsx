import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const Socials = () => {
  return (
    <div className="socials">
      <div className="socials__text">
        <div className="socials__text_header">
          Слідкуйте за нами в соціальних мережах
        </div>
        <div className="socials__text_links">
          <Link
            to="https://www.facebook.com/people/%D0%A1%D0%B5%D0%BC%D1%96%D0%BD%D0%B0%D1%80-%D1%82%D1%80%D0%B5%D0%BD%D1%96%D0%BD%D0%B3-%D1%88%D0%BA%D0%BE%D0%BB%D0%B0-WTS/100064810217621/"
            className="socials__text_link facebook"
          ></Link>
          <Link
            to="https://www.instagram.com/wts_school?igsh=MXgwY2RpbzdrZXp6NQ=="
            className="socials__text_link instagram"
          ></Link>
          <p className="socials__text_text">wts_school</p>
        </div>
      </div>
      <motion.div
        className="socials__image"
        initial={{ opacity: 0, x: 80 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 1.5, ease: [0.23, 1, 0.32, 1] }}
      ></motion.div>
    </div>
  );
};

export default Socials;
