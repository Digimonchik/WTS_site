import React, { useState } from "react";
import "./certificates.scss";
import CertificateItem from "./CertificateItem";
import {
  CertificatesService,
  getApiErrorMessage,
  statusOf,
} from "../../../services/CertificatesService";
import type { PublicCertificate } from "../../../services/CertificatesService";
import Modal from "../../../CommonComponents/Modals/Modal_certificate/Modal";

type Problem = { title: string; text: string } | null;

const CertificatesTable: React.FC = () => {
  const [seria, setSeria] = useState<string>("");
  const [number, setNumber] = useState<string>("");
  const [result, setResult] = useState<PublicCertificate | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [problem, setProblem] = useState<Problem>(null);

  const findCertificate = async (event: React.FormEvent) => {
    event.preventDefault();
    if (loading) return;

    setLoading(true);
    setResult(null);
    try {
      const found = await CertificatesService.check(seria, number);
      if (found) {
        setResult(found);
      } else {
        setProblem({
          title: "Не знайдено",
          text: "Сертифікат з такою серією та номером у базі не знайдено. Перевірте введені дані.",
        });
      }
    } catch (e) {
      setProblem(
        statusOf(e) === 429
          ? { title: "Забагато перевірок", text: "Зачекайте хвилину й спробуйте ще раз." }
          : {
              title: "Помилка",
              text: getApiErrorMessage(e, "Не вдалося перевірити сертифікат. Спробуйте пізніше."),
            }
      );
    } finally {
      setLoading(false);
    }
  };

  const closeProblem = () => setProblem(null);
  const canSubmit = seria.length > 0 && number.length >= 5 && !loading;

  return (
    <div className="certificate-list__container">
      {problem && (
        <Modal onClose={closeProblem} isOpen={Boolean(problem)}>
          <h2>{problem.title}</h2>
          <p style={{ fontSize: "20px" }}>{problem.text}</p>
          <button className="button" style={{ width: "170px" }} onClick={closeProblem}>
            ОК
          </button>
        </Modal>
      )}
      <h1 className="certificate-list__header">Перевірка сертифікату</h1>
      <form className="certificate__inputs" onSubmit={findCertificate}>
        <div className="input__container">
          <div className="input__name">Серія</div>
          <input
            placeholder="АА"
            maxLength={2}
            onChange={(event) => {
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
            onChange={(event) => setNumber(event.target.value.replace(/\D/g, ""))}
            value={number}
            className="input"
            inputMode="numeric"
            pattern="\d+"
          ></input>
        </div>
        <button
          type="submit"
          className={canSubmit ? "certificate__button" : "certificate__button disabled"}
          disabled={!canSubmit}
          aria-busy={loading}
        >
          {loading ? "Перевіряємо…" : "Перевірити"}
        </button>
      </form>
      <div className="certificate-list__table" aria-live="polite">
        {result ? (
          <CertificateItem
            name={result.name}
            number={result.number}
            date={result.date}
            bearer={result.bearer}
            description={result.description}
            seria={result.seria}
          ></CertificateItem>
        ) : null}
      </div>
    </div>
  );
};

export default CertificatesTable;
