import React from 'react';
import { Link } from 'react-router-dom';

const WarningPopup = ({showWarning}) => {
    return (
        <div className='warning' onClick={() => showWarning()}>
            <div className='warning__container'>
                <div className='overlay' onClick={() => showWarning()}></div>
                <div className='warning__main' onClick={(event) => event.stopPropagation()}>
                    <div className='warning__button_close' onClick={() => showWarning()}>x</div>
                    <div className='warning__text'> Для продовження необхідно авторизуватись на сайті</div>
                    <div className='warning__buttons'>
                        <Link to={'/auth/login'}><div className='button'>Логін</div></Link>
                        <Link to={'/auth/registration'}><div className='button'>Реєстрація</div></Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WarningPopup;
