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
          <Link className="socials__text_link facebook"></Link>
          <Link className="socials__text_link instagram"></Link>
          <p className="socials__text_text">wts_school</p>
        </div>
      </div>
      <motion.div
        className="socials__image"
        initial={{ opacity: 0, x: 80 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 1.2, ease: [0.23, 1, 0.32, 1] }}
      ></motion.div>
    </div>
  );
};

export default Socials;
