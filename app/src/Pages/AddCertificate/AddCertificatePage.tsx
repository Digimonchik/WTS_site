import React, { useState, useEffect } from "react";
import Header from "../Main/Components/Header/Header";
import Footer from "../Main/Components/Footer/Footer";
import Modal from "../../CommonComponents/Modals/Modal_certificate/Modal";
import okImage from "./ok.jpg";
import { useDispatch, useSelector } from "react-redux";
import { useContext } from "react";
import {
  addCertificate,
  fetchCertificates,
} from "../../store/ReduxStore/certificatesSlice";
import { authContext } from "../..";
import type { AppDispatch } from "../../store/ReduxStore";
import EditCertificatePage from "./EditCertificate";
import { useNavigate } from "react-router-dom";

// Кастомный хук для использования dispatch с правильным типом

type Certificate = {
  id: number | string;
  name: string;
  bearer: string;
  seria: string;
  number: string;
  date: string;
  description: string;
};



const AddCertificatePage: React.FC = () => {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [isHidden, setIsHidden] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [openModal, setOpenModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  const [name, setTitle] = useState<string>("");
  const [bearer, setBearer] = useState<string>("");
  const [id, setId] = useState<number | string>("");
  const [seria, setSeria] = useState<string>("");
  const [date, setDate] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const dispatch = useDispatch<AppDispatch>();
  const [selectedCertificate, setSelectedCertificate] =
    useState<Certificate | null>(null);



  const { authStore } = useContext(authContext);
  const navigate = useNavigate()
  useEffect(() => {

    if (authStore.isAuth === false) {
      navigate("/");
    }
  }, [authStore.isAuth]);


  const ModalSucces = () => {
    setOpenModal(true);
    setTimeout(() => {
      setOpenModal(false);
    }, 1000);
  };

  const HandleSubmit = async () => {
    const number = `${id}`;
    const certificate = { name, bearer, id, seria, number, date, description };

    const resultAction = await dispatch(addCertificate(certificate));
    if (resultAction.meta.requestStatus === "fulfilled") {
      setTitle("");
      setBearer("");
      setId("");
      setSeria("");
      setDate("");
      setDescription("");
      HandleGet();
      ModalSucces();
    } else {
      setError(resultAction.payload);
    }
  };

  const HandleGet = async () => {
    const certifcates = await dispatch(fetchCertificates());

    if (certifcates.meta.requestStatus === "fulfilled") {
      console.log("сертификаты загружены");
      const data = certifcates.payload as Certificate[];
      setCertificates(data);
    }
    if (certifcates.meta.requestStatus === "rejected") {

      setError("Помилка при завантаженні сертифікатів. Спробуйте ще раз.");
    }


  };

  const isFormValid = (): boolean => {
    return (
      name.trim() !== "" &&
      bearer.trim() !== "" &&
      id.toString().trim() !== "" &&
      seria.trim() !== "" &&
      date.trim() !== "" &&
      description.trim() !== ""
    );
  };

  return (
    <div className="addcertificate__page">
      <>
        <Modal isOpen={openModal} onClose={() => setOpenModal(false)}>
          <h2>Сертифікат додано</h2>
          <img src={okImage} className="modal__image"></img>
        </Modal>
      </>
      <>
        <Modal isOpen={error.length > 0} onClose={() => setError("")}>
          <h2 className="modal_header">Помилка</h2>
          <p>{error}</p>
          <button
            className="button"
            style={{
              width: "30px",
              height: "30px",
              marginTop: "10px",
              fontSize: "17px",
            }}
            onClick={() => setError("")}
          >
            ОК
          </button>
        </Modal>
      </>
      <Header />
      <h3 className="addcertificate__header">
        Додати новий сертифікат до бази
      </h3>

      <div className="certificates-list__button-container">
        <button className="button" onClick={() => HandleGet()}>
          завантажити список сертифікатів
        </button>
        {certificates.length > 0 && (
          <div
            className="certificates-list__button-container_close"
            onClick={() => setCertificates([])}
          >
            X
          </div>
        )}
      </div>

      {certificates.length > 0 && (
        <div className="certificates-list">
          {certificates.map((el) => (
            <div
              className="certificates-list__item"
              key={el.id}
              onClick={() => setSelectedCertificate(el)}
              style={{ cursor: "pointer" }}
            >
              {`${el.seria}  ${el.number}`}
            </div>
          ))}
        </div>
      )}

      {selectedCertificate && (
        <Modal isOpen={true} onClose={() => setSelectedCertificate(null)}>
          {isEditMode ? (
            <EditCertificatePage
              certificate={selectedCertificate}
              onClose={() => {
                setSelectedCertificate(null);
                HandleGet()
                setIsEditMode(false);
              }}



            />
          ) : <>
            <h2>Деталі сертифікату</h2>
            <p>
              <b>Назва:</b> {selectedCertificate.name}
            </p>
            <p>
              <b>Кому виданий:</b> {selectedCertificate.bearer}
            </p>
            <p>
              <b>Серія:</b> {selectedCertificate.seria}
            </p>
            <p>
              <b>Номер:</b> {selectedCertificate.number}
            </p>
            <p>
              <b>Дата:</b> {selectedCertificate.date}
            </p>
            <p>
              <b>Опис:</b> {selectedCertificate.description}
            </p>
            <button
              className="button"
              style={{ marginTop: "10px", width: '70%' }}
              onClick={() => setSelectedCertificate(null)}
            >
              Закрити
            </button>
            <button
              className="button"
              style={{ marginTop: "10px", width: '70%' }}
              onClick={() => {
                setIsEditMode(true);
              }}>
              редагувати
            </button></>}
        </Modal>
      )}

      <div className="addcertificate__form_container">
        <form className="addcertificate__form">
          <div className="addcertificate__form_input">
            <label htmlFor="name" className="addcertificate__form_label">
              Назва сертифікату:
              <input
                id="name"
                className="addcertificate__form_field"
                list="certificate-names"
                value={name}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="Оберіть або введіть сертифікат..."
              />
              <datalist id="certificate-names">
                <option value="Основи ресторанного бізнесу" />
                <option value="Організації виробництва, сервісу та обслуговування в закладах ресторанного господарства" />
                <option value="Санітарія то гігієна" />
                <option value="Технологія виробництва кулінарної продукції" />
                <option value="Устаткування закладів ресторанногогосподарства" />
                <option value="Особливості кухонь народів світу" />
                <option value="Інноваційні методи математичного моделювання та нові можливості використання блокчейн технологій у системах управління якістю" />
                <option value="Особливості експлуатації і технічного сервісу технологічного обладнання харчових виробництв" />
                <option value="Курс для керівників та членів групи НАССР(ХАССП)" />
                <option value="Технологічні розрахунки, облік і звітність на підприємствах громадського харчування" />
              </datalist>
            </label>
          </div>

          <div className="addcertificate__form_input">
            <label htmlFor="bearer" className="addcertificate__form_label">
              Кому виданий:(ПІБ)
              <input
                id="bearer"
                className="addcertificate__form_field"
                placeholder="ПІБ"
                value={bearer}
                onChange={(e) => setBearer(e.target.value)}
                required
              />
            </label>
          </div>

          <div className="addcertificate__form_input">
            <label htmlFor="id" className="addcertificate__form_label">
              Номер:
              <input
                id="id"
                className="addcertificate__form_field"
                placeholder="123456"
                value={id}
                onChange={(e) => {
                  const value = e.target.value;
                  if (/^\d*$/.test(value)) {
                    setId(value);
                  }
                }}
                onInvalid={(e) => {
                  (e.target as HTMLInputElement).setCustomValidity(
                    'Поле "Номер" має містити лише цифри'
                  );
                }}
                onInput={(e) => {
                  (e.target as HTMLInputElement).setCustomValidity("");
                }}
                inputMode="numeric"
                required
              />
            </label>
          </div>

          <div className="addcertificate__form_input">
            <label htmlFor="seria" className="addcertificate__form_label">
              Серія:
              <input
                id="seria"
                className="addcertificate__form_field"
                placeholder="АА"
                value={seria}
                onChange={(e) => {
                  const value = e.target.value.toUpperCase();
                  if (/^[A-Za-zА-Яа-яІіЇїЄєҐґ]{0,2}$/.test(value)) {
                    setSeria(value);
                  }
                }}
                maxLength={2}
                required
              />
            </label>
          </div>

          <div className="addcertificate__form_input">
            <label htmlFor="date" className="addcertificate__form_label">
              Дата видачі:
              <input
                id="date"
                className="addcertificate__form_field"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </label>
          </div>

          <div className="addcertificate__form_input">
            <label htmlFor="description" className="addcertificate__form_label">
              Додаткова інформація (к-сть кредитів, період навчання):
              <input
                id="description"
                className="addcertificate__form_field"
                placeholder="Опис"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </label>
          </div>

          <button
            className="button addcertificate__button"
            type="submit"
            onClick={(e) => {
              e.preventDefault();
              HandleSubmit();
            }}
            disabled={!isFormValid()}
            style={{
              opacity: isFormValid() ? 1 : 0.5,
              cursor: isFormValid() ? "pointer" : "not-allowed",
            }}
          >
            Зберегти
          </button>
        </form>
      </div>

      <Footer />
    </div>
  );
};

export default AddCertificatePage;
