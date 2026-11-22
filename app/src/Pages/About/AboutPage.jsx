import React from "react";
import { Link } from "react-router-dom";

const AboutPage = () => {
  return (
    <div className="about-page">
      <div className="about-page__container">
        <div className="about-page__header">
          <div className="about-page__header_text">
            СЕМІНАР-ТРЕНІНГ ШКОЛА WTS
          </div>
          <div className="about-page__header_buttons-container">
            <Link className="button about-page__header_button" to="legal-info">
              <div>Юридична інформація</div>
            </Link>
            <Link className="button about-page__header_button" to="offer">
              <div>Публічна оферта</div>
            </Link>
            <Link className="button about-page__header_button" to="payment">
              <div>Реквізити для оплати</div>
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AboutPage;
