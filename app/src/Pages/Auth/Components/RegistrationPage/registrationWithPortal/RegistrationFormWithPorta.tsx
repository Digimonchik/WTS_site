import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { registration } from "../../../../../store/ReduxStore/authSlice";
import type { AppDispatch, RootState } from "../../../../../store/ReduxStore";
import Portal from "./Portal";

interface RegistrationFormData {
    login: string;
    firstName: string;
    lastName: string;
    patronymic: string;
    email: string;
    password: string;
    checked: boolean;
}

const RegistrationForm: React.FC = () => {
    const [error, setError] = useState<string>("");
    const [formData, setFormData] = useState<RegistrationFormData>({
        login: "",
        firstName: "",
        lastName: "",
        patronymic: "",
        email: "",
        password: "",
        checked: false,
    });

    const [validationErrors, setValidationErrors] = useState<
        Partial<RegistrationFormData>
    >({});

    const dispatch = useDispatch<AppDispatch>();
    const authError = useSelector((state: RootState) => state.auth.error);

    // console.log(error);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type, checked } = e.target;

        if (type === "checkbox") {
            setFormData((prevData) => ({ ...prevData, [name]: checked }));
        }
        else if (name === 'login') {
            setFormData((prevData) => ({ ...prevData, [name]: value.toLowerCase() }));
        }
        else {
            setFormData((prevData) => ({ ...prevData, [name]: value }));
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();


        const newValidationErrors: Partial<RegistrationFormData> = {};

        if (formData.login.length <= 3) {
            newValidationErrors.login = "Логін має бути довше 3 символів";
        }

        if (formData.password.length < 8) {
            newValidationErrors.password = "Пароль має бути більше 8 символів";
        }

        if (Object.keys(newValidationErrors).length > 0) {
            setValidationErrors(newValidationErrors);
            return;
        }

        const result = await dispatch(registration(formData));

        if (registration.rejected.match(result)) {
            setHidden(!isHidden)
        }

    };


    const [isHidden, setHidden] = useState<boolean>(false)
    const handleClick = (): void => {
        setHidden(!isHidden)
    }



    return (
        <div className="page">
            {!isHidden ?
                <Portal>
                    <div className="error-anchor__container" onClick={handleClick}>
                        <div className="error-form">
                            <h2>Помилка реєстрації</h2>
                            <div className="error-form__header">{authError}</div>
                        </div>
                    </div>
                </Portal>
                :
                <div className="form-container">
                    <div className="form__header">Форма реєстрації нового користувача</div>

                    <form className="form" onSubmit={handleSubmit}>
                        <div className="form__inputs">
                            <div className="form__personal-info">
                                <div className="form__personal-info_header">
                                    Обов'язково перевірте інформацію, бо вона буде відображатися на
                                    ваших сертифікатах
                                </div>
                                <label className="form__label user">Ім'я</label>
                                <input
                                    type="text"
                                    name="firstName"
                                    value={formData.firstName}
                                    onChange={handleChange}
                                    placeholder="Ім'я"
                                    className="form__input name"
                                    required
                                />

                                <label className="form__label user">Прізвище</label>
                                <input
                                    type="text"
                                    name="lastName"
                                    value={formData.lastName}
                                    onChange={handleChange}
                                    placeholder="Прізвище"
                                    className="form__input lastname"
                                    required
                                />

                                <label className="form__label user">По батькові</label>
                                <input
                                    type="text"
                                    name="patronymic"
                                    value={formData.patronymic}
                                    onChange={handleChange}
                                    placeholder="По батькові"
                                    className="form__input surname"
                                    required
                                />
                            </div>
                            <div className="form__auth-info">
                                <div className="form__input-container">
                                    {validationErrors.login && (
                                        <div className="form__error-message">
                                            {validationErrors.login}
                                        </div>
                                    )}

                                    <label className="form__label user">Логін</label>
                                    <input
                                        type="text"
                                        name="login"
                                        value={formData.login}
                                        onChange={handleChange}
                                        placeholder="Логін"
                                        className="form__input"
                                        required
                                    />
                                </div>
                                <label className="form__label ">Електронна пошта</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="Електронна пошта"
                                    className="form__input"
                                    required
                                />
                                <div className="form__input-container">
                                    {validationErrors.password && formData.password?.length < 8 && (
                                        <div className="form__error-message">
                                            {validationErrors.password}
                                        </div>
                                    )}
                                    <label className="form__label lock">Пароль</label>
                                    <input
                                        type="password"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="Пароль"
                                        className="form__input"
                                        required
                                    />
                                </div>
                            </div>
                        </div>
                        {error.length > 0 && <div className="form__error">{error}</div>}
                        <div className="form__checkbox">
                            <label>
                                <input
                                    type="checkbox"
                                    name="checked"
                                    required
                                    checked={formData.checked}
                                    onChange={handleChange}
                                />
                                Я погоджуюсь з умовами обробки персональних данних
                            </label>
                        </div>
                        <button type="submit" className="form__submit">
                            Зареєструватися
                        </button>
                    </form>
                </div>}
        </div>
    );
};

export default RegistrationForm;
