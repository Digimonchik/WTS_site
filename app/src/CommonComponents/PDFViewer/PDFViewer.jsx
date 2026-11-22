import React from 'react';
import { useParams } from 'react-router-dom';

const PDFViewer = () => {
    const { filename } = useParams();
    return (
        <div>
      <iframe 
        src={`PDF/${filename}.pdf`}
        width="100%" 
        height="600px" 
        title="PDF Viewer">
      </iframe>
    </div>
    
    );
};

export default PDFViewer;