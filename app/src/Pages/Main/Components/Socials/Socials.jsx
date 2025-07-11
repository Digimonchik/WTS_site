import React, { useRef, useEffect, useState } from "react";
import { Link } from "react-router-dom";

const Socials = () => {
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
      <div
        ref={imageRef}
        className={`socials__image${visible ? " visible" : ""}`}
      ></div>
    </div>
  );
};

export default Socials;
