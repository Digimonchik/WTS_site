import React from 'react';

const ArticleHeader = ({refFunction}) => {

    return (
        <div className='articles__header'>
                <div className='articles__header_text'>
                <h1 className='articles__header_text_main'>Корисні матеріали і посилання</h1>
               <div className='articles__header_text_desription'></div>
               </div>
                <div className='articles__header_links'>
                <div className='articles__header_link'>Основні законодавчі акти</div>
                <div className='articles__header_link'>Статті по ХАССП</div>
                <div className='articles__header_link' onClick={() => {
                    console.log('click')
                    refFunction()
                }}>Інформація для працівників</div>
                </div>

            </div>
    );
};

export default ArticleHeader;