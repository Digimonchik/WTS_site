import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./levels.scss";

const Levels = () => {
  const levelRefs = [useRef(), useRef(), useRef()];
  const [visible, setVisible] = useState([false, false, false]);

  useEffect(() => {
    const observer = new window.IntersectionObserver(
      (entries) => {
        entries.forEach((entry, idx) => {
          if (entry.isIntersecting) {
            setVisible((prev) => {
              const updated = [...prev];
              updated[idx] = true;
              return updated;
            });
          }
        });
      },
      { threshold: 0.2 }
    );
    levelRefs.forEach((ref) => {
      if (ref.current) observer.observe(ref.current);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="levels">
      <div className="levels__header">
        Індивідуальні програми навчання HACCP
      </div>

      <div className="levels__container">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            ref={levelRefs[i]}
            className={`levels__level${
              visible[i] ? " visible" : ""
            }`}
          >
            <div className={`levels__level_image ${getLevelClass(i)}`}></div>
            <div className={`levels__level_container ${getLevelClass(i)}`}>
              <div className="levels__level_header">{getLevelHeader(i)}</div>
              <div className="levels__level_text">
                {getLevelText(i)}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="levels__buttons">
        <Link to="/haccp" className="levels__buttons_button button">
          Детальніше про HACCP
        </Link>
        <Link
          className="button"
          style={{
            marginRight: "20px",
            fontSize: "1.5rem",
            borderRadius: "35px",
            width: "20rem",
            height: "4rem",
            backgroundColor: "var(--blue-color)",
          }}
        >
          Обрати курс
        </Link>
      </div>
    </div>
  );
};

const getLevelClass = (index) => {
  switch (index) {
    case 0:
      return "first";
    case 1:
      return "second";
    case 2:
      return "third";
    default:
      return "";
  }
};

const getLevelHeader = (index) => {
  switch (index) {
    case 0:
      return "Базовий рівень";
    case 1:
      return "Середній рівень";
    case 2:
      return "Продвинутий рівень";
    default:
      return "";
  }
};

const getLevelText = (index) => {
  switch (index) {
    case 0:
      return "Для тих, хто бажає ознайомитись з поняттям харчової безпеки";
    case 1:
      return "Підійде для тих, хто вже знайомий з основами і хоче поглибити свої знання.";
    case 2:
      return "Для тих, кто прагне самостійно впровадити HACCP на підприємстві з нуля";
    default:
      return "";
  }
};

export default Levels;
