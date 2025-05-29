import React, { useState } from "react";
import Header from "../Main/Components/Header/Header";
import Footer from "../Main/Components/Footer/Footer";
import Modal from "../../CommonComponents/Modals/Modal_certificate/Modal";
import okImage from "./ok.jpg";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch } from "../../store/ReduxStore";
import { updateCertificate } from "../../store/ReduxStore/certificatesSlice";

// Кастомный хук для использования dispatch с правильным типом

type CertificateProp = {
    certificate: {
        id: number | string;
        name: string;
        bearer: string;
        seria: string;
        number: string;
        date: string;
        description: string;
    }
    onClose: () => void;
};

const EditCertificatePage: React.FC<CertificateProp> = ({ certificate, onClose }) => {

    const dispatch = useDispatch<AppDispatch>();

    const [name, setTitle] = useState<string>(certificate.name);
    const [bearer, setBearer] = useState<string>(certificate.bearer);
    const [id, setId] = useState<number | string>(certificate.id);
    const [seria, setSeria] = useState<string>(certificate.seria);
    const [date, setDate] = useState<string>(certificate.date);
    const [description, setDescription] = useState<string>(certificate.description);



    const HandleSubmit = async () => {
        const number = `${seria} ${id}`;
        const certificate = { name, bearer, id, seria, number, date, description };
        const responce = await dispatch(updateCertificate(certificate))
        console.log(responce)
        if (responce.meta.requestStatus === "fulfilled") {
            console.log("сертифікат оновлено");

            onClose();
        } else {
            console.log("сертифікат не оновлено");
        }
    }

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

        <div className='edit__container'>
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
                            <option value="Сертифікат 1" />
                            <option value="Сертифікат 2" />
                            <option value="Сертифікат 3" />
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
    );
}
export default EditCertificatePage;
