import React from "react";
import { Link } from "react-router-dom";

const Levels = () => {
  return (
    <div className="levels">
      <div className="levels__header">
        Індивідуальні програми навчання HACCP
      </div>

      <div className="levels__container">
        <div className="levels__level">
          <div className="levels__level_image first"></div>
          <div className="levels__level_container first">
            <div className="levels__level_header">Базовий рівень</div>
            <div className="levels__level_text">
              {" "}
              Для тих, хто бажає ознайомитись з поняттям харчової безпеки
            </div>
          </div>
        </div>
        <div className="levels__level">
          <div className="levels__level_image second"></div>
          <div className="levels__level_container second">
            <div className="levels__level_header">Середній рівень</div>
            <div className="levels__level_text">
              Підійде для тих, хто вже знайомий з основами і хоче поглибити свої
              знання.
            </div>
          </div>
        </div>
        <div className="levels__level">
          <div className="levels__level_image third"></div>
          <div className="levels__level_container third">
            <div className="levels__level_header">Продвинутий рівень</div>
            <div className="levels__level_text">
              Для тих, кто прагне самостійно впровадити HACCP на підприємстві з
              нуля
            </div>
          </div>
        </div>
      </div>
      <div className="levels__buttons">
        <Link
          to="/haccp"
          className="button"
          style={{
            marginRight: "20px",
            width: "20rem",
            height: "4rem",
            borderRadius: "35px",
            fontSize: "1.5rem",
            backgroundColor: "var(--orange-color)",
          }}
        >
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

export default Levels;
