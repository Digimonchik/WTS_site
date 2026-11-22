import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { setBalance, updateBalance } from "../../store/ReduxStore/balanceSlice";
import { logout } from "../../store/ReduxStore/authSlice";
import Button from "../../ui/Button/Button";
import CreatePDF from "../CreatePDF/CreatePDF";

const Cabinet = () => {
  const dispatch = useDispatch();
  const balance = useSelector((state) => state.balance.balance);
  const isAuth = useSelector((state) => state.auth.isAuth);
  const role = useSelector((state) => state.auth.role);
  const userInfo = useSelector((state) => state.auth.userInfo);
  const testsDone = useSelector((state) => state.auth.testsDone);

  const navigate = useNavigate();

  const { firstName, lastName, patronymic, email } = userInfo;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    dispatch(logout());
  };

  const ChangeBalance = () => {
    const newBalance = prompt("сумма", 0);
    dispatch(setBalance(newBalance));
    const id = localStorage.getItem("user");
    dispatch(updateBalance({ id, balance: newBalance }));
  };

  console.log(localStorage.getItem("token"));

  useEffect(() => {
    if (isAuth === false) {
      navigate("/");
    }
  }, [isAuth]);

  return (
    <div className="cabinet">
      {role === "admin" && (
        <Link
          to={"/admin/certificates"}
          className="button"
          style={{
            justifySelf: "center",
            alignSelf: "center",
            width: "200px",
            marginTop: "50px",
          }}
        >
          додати сертифікат
        </Link>
      )}
      <div className="cabinet__container">
        <div className="cabinet__personal-data">
          <span className="cabinet__personal-data_item">
            ПІБ: {lastName} {firstName} {patronymic}
          </span>
          <span className="cabinet__personal-data_item">Пошта: {email}</span>
          <Button variant="secondary" size="sm" onClick={handleLogout}>
            Вийти з акаунта
          </Button>
        </div>
        <div className="cabinet__balance">
          <span className="cabinet__balance_header">
            Ваш Баланс: {balance}
          </span>{" "}
        </div>
        <div className="cabinet__sertificates">
          <h1> Ваші сертифікати</h1>
          <ul className="cabinet__sertificates_container">
            {testsDone.map((el, index) => (
              <li className="cabinet__sertificate" key={index}>
                <div className="cabinet__sertificate_name">
                  Назва: {el.testName}
                </div>
                <div className="cabinet__sertificate_name">
                  Власник: {el.bearer}
                </div>

                <CreatePDF bearer={el.bearer} testName={el.testName} />

              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Cabinet;
