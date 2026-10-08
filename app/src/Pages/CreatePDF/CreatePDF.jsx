import React, { useState } from 'react';

// Кнопка загрузки сертификата. @react-pdf/renderer (тяжёлая библиотека) и сам
// документ подгружаются только по клику и не попадают в основной бандл.
const CreatePDF = ({ bearer, testName }) => {
  const [isLoading, setLoading] = useState(false);

  const handleDownload = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    setLoading(true);
    try {
      const [{ pdf }, { default: CertificateDocument }] = await Promise.all([
        import('@react-pdf/renderer'),
        import('./CertificateDocument'),
      ]);
      const blob = await pdf(
        <CertificateDocument bearer={bearer} testName={testName} />
      ).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'certificate.pdf';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      console.error('Не вдалося сформувати сертифікат', err);
      alert('Не вдалося сформувати сертифікат. Спробуйте ще раз.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <a
      className='pdf__button'
      href='#'
      role='button'
      aria-disabled={isLoading}
      onClick={handleDownload}
    >
      {isLoading ? 'Формування...' : 'Завантажити сертифікат'}
    </a>
  );
};

export default CreatePDF;
