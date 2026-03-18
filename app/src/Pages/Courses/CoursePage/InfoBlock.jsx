import React, { useState } from "react";

const InfoBlock = ({ format, header, content }) => {
  const [state, setState] = useState("hidden");

  const isFormat = () => (
    <div className="info-block__description">
      <div className="info-block__description_section">{format.title}</div>
      <ul className="info-block__description_section">
        {format.app.map((el, idx) => (
          <li key={idx}>{el}</li>
        ))}
      </ul>
      <div className="info-block__description_section">
        {format.description}
      </div>
    </div>
  );

  const checkObj = () => {
    if (typeof content === "object") {
      return (
        <ul className="info-block__description">
          {Object.keys(content).map((key) => (
            <li className="info-block__description_section" key={key}>
              {content[key].title}
              <ul>
                {content[key].description.map((el, idx) => (
                  <li key={idx}>{el}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      );
    } else if (content.length === 0) {
      return <div className="info-block__description"></div>;
    } else {
      return (
        <div className="info-block__description">
          <div className="info-block__description_section">{content}</div>
        </div>
      );
    }
  };

  const handleClick = () => {
    if (state === "hidden") {
      setState("fade-in");
    } else if (state === "fade-in") {
      setState("fade-out");
    } else if (state === "fade-out") {
      setState("fade-in");
    }
  };

  const handleAnimationEnd = () => {
    if (state === "fade-out") {
      setState("hidden");
    }
  };

  return (
    <div className="info-block__container">
      <div onClick={handleClick} className="info-block__header">
        <div className="info-block__header_text">{header}</div>
        <div className="info-block__header_image"></div>
      </div>
      <div
        className={`info-block__text ${state}`}
        onAnimationEnd={handleAnimationEnd}
      >
        {format ? isFormat() : checkObj()}
      </div>
    </div>
  );
};

export default InfoBlock;
