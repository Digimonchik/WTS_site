import React from 'react';

const PopupForm = ({child}) => {
    return (
        <div className='popup-container'>
        <div className='overlay'></div>
        <div className='popup' onClick =  {(event) => event.stopPropagation()}>
           {child}
        </div>
        </div>
    );
};

export default PopupForm;