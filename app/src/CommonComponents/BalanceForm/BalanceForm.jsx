import React from 'react';


const BalanceForm = () => {
    return (
        <div className='balance__popup_container'>
        <div className='overlay'></div>
        <div className='balance__popup' onClick =  {(event) => event.stopPropagation()}>
            <div className='balance__popup_header'>
                Ваш баланс:
            </div>
            <button className='button'>Поповнити гаманець</button>
            <button className='button'>Підтвердити списання</button>
        </div>
        </div>
    );
};

export default PopupForm;