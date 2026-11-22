import React from "react";

const Payment = () => {
  return (
    <div className="payment">
      <div className="payment__container">
        <div className="payment__header">Реквізити для оплати</div>
        <div className="payment__text">
          <div className="payment__text_item">Код отримувача: 2759000035</div>
          <div className="payment__text_item">
            Рахунок отримувача: UA493052990000026002045013268
          </div>
          <div className="payment__text_item">
            Назва банку: АТ КБ "ПРИВАТБАНК"
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payment;
