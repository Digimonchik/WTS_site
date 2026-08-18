import React, { useEffect } from "react";
import Footer from "../Main/Components/Footer/Footer";
import Header from "../Main/Components/Header/Header";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { setBalance, updateBalance } from "../../store/ReduxStore/balanceSlice";
import CreatePDF from "../CreatePDF/CreatePDF";
import usePDF from "@react-pdf/renderer";
import TestPDFHook from "../CreatePDF/TestPDFHook";

const Cabinet = () => {
  const dispatch = useDispatch();
  const balance = useSelector((state) => state.balance.balance);
  const isAuth = useSelector((state) => state.auth.isAuth);
  const role = useSelector((state) => state.auth.role);
  const userInfo = useSelector((state) => state.auth.userInfo);
  const testsDone = useSelector((state) => state.auth.testsDone);

  const navigate = useNavigate();

  const { firstName, lastName, patronymic, email } = userInfo;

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
      <Header></Header>
      {role === "admin" && (
        <Link
          to={"/certificates/add"}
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
          {/* <button  style ={{width: '150px'}} className='button'>редагувати дані</button> */}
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

                {/*             
                    <Link to = '/createPDF'><div>друкувати сертифікат</div></Link> */}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <Footer></Footer>
    </div>
  );
};

export default Cabinet;
