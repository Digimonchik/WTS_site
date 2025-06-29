import React from "react";
import { Link } from "react-router-dom";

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
      <div className="socials__image"></div>
    </div>
  );
};

export default Socials;
