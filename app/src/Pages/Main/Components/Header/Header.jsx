import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import PopupForm from "../../../../CommonComponents/PopupForm/PopupForm";
import { useDispatch, useSelector } from "react-redux";
import { logout, setAuth, setUser as setAuthUser } from "../../../../store/ReduxStore/authSlice";
import LoginForm from "../../../Login/LoginForm";
import Cookies from "js-cookie";
import PopupMenu from "../../../../CommonComponents/PopupMenu/PopupMenu";

function Header() {
  const [isHidden, setHidden] = useState("none");
  const [user, setUser] = useState("");
  const [isOpen, setOpen] = useState(false);

  const dispatch = useDispatch();
  const balance = useSelector((state) => state.balance.balance);
  const isAuth = useSelector((state) => state.auth.isAuth);
  const authUser = useSelector((state) => state.auth.user);

  useEffect(() => setUser(authUser), [authUser]);

  const handleLogout = () => {
    Cookies.remove("refreshToken");
    setHidden("none");
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    dispatch(logout());
    dispatch(setAuth(false));
    dispatch(setAuthUser({}));
  };

  const HandleClick = () => {
    isHidden === "none" ? setHidden("") : setHidden("none");
    console.log(isHidden);
  };

  return (
    <header className="header">
      {!isAuth && (
        <div
          style={{
            display: isHidden,
            position: "absolute",
            zIndex: "2",
            top: "0px",
            width: "100%",
            height: "100vh",
          }}
          onClick={() => HandleClick()}
        >
          <PopupForm child={<LoginForm />}></PopupForm>
        </div>
      )}
      <Link to="/">
        <div className="header__logo"></div>
      </Link>
      <div className="header__navigation">
        {/* <Link className='header__navigation_link' to='/courses'>Актуальні курси</Link> */}
        <Link className="header__navigation_link" to="/articles">
          Корисні посилання
        </Link>
        {/* <Link className='header__navigation_link' to='/tests'>Тестування</Link> */}
        <Link className="header__navigation_link" to="/sertificates">
          Сертифікати
        </Link>
        <Link className="header__navigation_link" to="/programs">
          Програми курсів
        </Link>
        <Link className="header__navigation_link" to="/about">
          Про нас
        </Link>
      </div>
      <div className="header__burger" onClick={() => setOpen(!isOpen)}>
        ☰
      </div>
      {isOpen && <PopupMenu></PopupMenu>}
      {isAuth && (
        <div className="header__auth_balance">
          Ваш баланс: {balance}
        </div>
      )}

      {!isAuth && (
        <div className="header__auth__buttons">
          <button
            className="button-header button"
            style={{ backgroundColor: "white", color: "var(--main-color)" }}
            onClick={() => HandleClick()}
          >
            Логін
          </button>
          <Link to="/auth/registration">
            <button
              className="button button-header"
              style={{ backgroundColor: "white", color: "var(--main-color)" }}
              onClick={() => HandleClick()}
            >
              Реєстрація
            </button>
          </Link>
        </div>
      )}
      {isAuth && (
        <div className="header__auth__buttons">
          <Link className="button button-header" to="/cabinet">
            Особистий кабінет
          </Link>
          <div className="button button-header" onClick={() => handleLogout()}>
            Вийти
          </div>
        </div>
      )}
    </header>
  );
}

export default Header;
