import React, { useEffect, useState } from "react";
import "./certificates.scss";
import CertificateItem from "./CertificateItem";
import { CertificatesArray } from "./CertificatesArray";
import ErrorPopup from "./ErrorPopup";
import {
  addCertificate,
  fetchCertificates,
} from "../../../store/ReduxStore/certificatesSlice";
import type { AppDispatch } from "../../../store/ReduxStore";
import { useDispatch } from "react-redux";
import Modal from "../../../CommonComponents/Modals/Modal_certificate/Modal";
import { set } from "mobx";
// Интерфейс для описания данных сертификата
interface Certificate {
  id: number;
  seria: string;
  name: string;
  number: string;
  date: string;
  bearer?: string;
  description: string;
}
const initialCertificates: Certificate[] = []


const CertificatesTable: React.FC = () => {
  const [seria, setSeria] = useState<string>("");
  const [number, setNumber] = useState<string>("");
  const [initialCertificates, setInitialCertificates] = useState<Certificate[]>(
    CertificatesArray
  );
  const [certificate, setCertificate] = useState<Certificate[]>([]);
  const [error, setError] = useState<boolean>(false);

  // useEffect(() => {
  //   console.log(seria);
  // }, [seria]);

  const dispatch = useDispatch<AppDispatch>();


  const FindCertificate = async (event: any) => {
    console.log("отправлено");

    event.preventDefault();

    const certificates = await dispatch(fetchCertificates());
    if (certificates.meta.requestStatus === "fulfilled") {
      console.log("сертификаты загружены");
      const data = certificates.payload as Certificate[];
      console.log(data)
      setInitialCertificates(data);
      console.log(initialCertificates)
      const newArray = data.filter((obj) =>
        obj.seria.toString().startsWith(seria)
      );
      console.log(newArray)
      const sortedNewArray = newArray.filter((obj) =>
        obj.id.toString().startsWith(number)

      );
      console.log(sortedNewArray)
      setCertificate(sortedNewArray);
      console.log("сертификаты", sortedNewArray);
      if (sortedNewArray.length === 0) {

        setError(true);
      }
    }
    if (certificates.meta.requestStatus === "rejected") {
      alert("Ошибка загрузки сертификатов");

    }




  };

  const onClose = () => {
    setError(!error);
  };

  return (
    <div className="certificate-list__container">
      {error && (
        <Modal
          onClose={onClose}
          isOpen={error}
        > <h2>Помилка</h2>
          <p style={{ fontSize: '20px' }}>Сертифікат в базі не знайдено</p>
          <button className="button" style={{ width: '170px' }} onClick={() => onClose()}> ОК</button></Modal>
      )}
      {/* <div className="certificate-list__header">Перевірка сертифікату</div> */}
      {/* <div className="certificate-list__header">Перевірка сертифікату</div> */}
      {/* {error && <ErrorPopup onClick={onClose}></ErrorPopup>} */}
      <h1 className="certificate-list__header">Перевірка сертифікату</h1>
      <form className="certificate__inputs">
        <div className="input__container">
          <div className="input__name">Серія</div>
          <input
            placeholder="АА"
            maxLength={2}
            onChange={(event) => {
              // Оставляем только буквы (кириллица и латиница)
              const value = event.target.value.replace(/[^a-zA-Zа-яА-ЯіІїЇєЄґҐ]/g, "");
              setSeria(value.toUpperCase());
            }}
            value={seria}
            required
            className="input seria"
            pattern="[A-Za-zА-Яа-яІіЇїЄєҐґ]{2}"
          ></input>
        </div>

        <div className="input__container">
          <div className="input__name">Номер</div>
          <input
            placeholder="1234567"
            minLength={5}
            required
            onChange={(event) => {

              const value = event.target.value.replace(/\D/g, "");
              setNumber(value);
            }}
            value={number}
            className="input"
            inputMode="numeric"
            pattern="\d+"
          ></input>
        </div>
        {number.length < 5 ? (
          <button
            type="submit"
            className="certificate__button disabled"
            disabled
          >
            Перевірити
          </button>
        ) : (
          <button
            type="submit"
            className="certificate__button"
            onClick={(event) => FindCertificate(event)}
          >
            Перевірити
          </button>
        )}
      </form>
      <div className="certificate-list__table">
        {certificate.map((el) => (
          <CertificateItem
            id={el.id}
            name={el.name}
            number={el.number}
            date={el.date}
            bearer={el.bearer}
            description={el.description}
            seria={el.seria}
          ></CertificateItem>
        ))}
      </div>
    </div>
  );
};

export default CertificatesTable;
