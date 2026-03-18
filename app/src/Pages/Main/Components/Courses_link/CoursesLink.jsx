import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const CoursesLink = () => {
  return (
    <motion.div
      className="courses-link"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
    >
      <h1 className="courses-link__header">
        ШИРОКИЙ СПЕКТР КУРСІВ ПІДВИЩЕННЯ КВАЛІФІКАЦІЇ
      </h1>
      <Link className="courses-link__button button" to="/courses">
        <div>Переглянути</div>
      </Link>
    </motion.div>
  );
};

export default CoursesLink;
