import React from 'react';
import { useParams } from 'react-router-dom';




const PDFViewer = () => {
    const { filename } = useParams(); // Получаем имя файла из URL
    return (
        <div>
      <iframe 
        src={`PDF/${filename}.pdf`} // Динамическая подстановка имени файла
        width="100%" 
        height="600px" 
        title="PDF Viewer">
      </iframe>
    </div>
    
    );
};

export default PDFViewer;