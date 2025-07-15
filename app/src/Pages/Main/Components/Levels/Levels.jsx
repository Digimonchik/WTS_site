import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import "./levels.scss";

const levelsData = [
  {
    class: "first",
    header: "Базовий рівень",
    text: "Для тих, хто бажає ознайомитись з поняттям харчової безпеки",
  },
  {
    class: "second",
    header: "Середній рівень",
    text: "Підійде для тих, хто вже знайомий з основами і хоче поглибити свої знання.",
  },
  {
    class: "third",
    header: "Продвинутий рівень",
    text: "Для тих, кто прагне самостійно впровадити HACCP на підприємстві з нуля",
  },
];

const levelVariants = {
  hidden: { opacity: 0, y: 60 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.23, 1, 0.32, 1] },
  },
};

const Levels = () => (
  <div className="levels">
    <div className="levels__header">Індивідуальні програми навчання HACCP</div>
    <div className="levels__container">
      {levelsData.map((level, i) => (
        <motion.div
          key={i}
          className={`levels__level ${level.class}`}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={levelVariants}
        >
          <div className={`levels__level_image ${level.class}`}></div>
          <div className={`levels__level_container ${level.class}`}>
            <div className="levels__level_header">{level.header}</div>
            <div className="levels__level_text">{level.text}</div>
          </div>
        </motion.div>
      ))}
    </div>
    <div className="levels__buttons">
      <Link to="/articles" className="levels__buttons_button button">
        Детальніше про HACCP
      </Link>
      <Link to="courses" className="button levels__buttons_button">
        Обрати курс
      </Link>
    </div>
  </div>
);

export default Levels;
