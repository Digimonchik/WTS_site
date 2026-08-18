import React from 'react';
import CreatePDF from './CreatePDF';
import { useSelector } from 'react-redux';
import { PDFViewer } from '@react-pdf/renderer';

const PDFPage = () => {



    const testsDone = useSelector((state) => state.auth.testsDone)

    const test = testsDone[0]

    if (!test) {
        return (
            <div className="pdf__empty">
                У вас поки немає сертифікатів.
            </div>
        );
    }

    return (
    <div>
    <PDFViewer style={{width: '100%',
    height: '100vh'}}>
      <CreatePDF></CreatePDF>
        <CreatePDF bearer = {test.bearer} testName = {test.testName}/>
      </PDFViewer>
    </div>
    );
};

export default PDFPage;