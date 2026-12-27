import styles from "./DecisionTree.module.scss";

type Result = "critical" | "safe" | "next";

interface Outcome {
  answer: "ТАК" | "НІ";
  result: Result;
  text: string;
}

interface Question {
  text: string;
  outcomes: Outcome[];
}

interface Step {
  id: string;
  questions: Question[];
}

const STEPS: Step[] = [
  {
    id: "П1",
    questions: [
      {
        text: "Чи наявні на цьому етапі контрольні заходи для цього небезпечного фактора?",
        outcomes: [
          { answer: "ТАК", result: "next", text: "Перейдіть до П2" },
          { answer: "НІ", result: "next", text: "Дайте відповідь на додаткове питання" },
        ],
      },
      {
        text: "Чи необхідний контроль на цьому етапі для безпечності продукту?",
        outcomes: [
          { answer: "ТАК", result: "next", text: "Модифікуйте цей етап, процес чи продукт і поверніться до П1" },
          { answer: "НІ", result: "safe", text: "Не ККТ. Стоп" },
        ],
      },
    ],
  },
  {
    id: "П2",
    questions: [
      {
        text: "Чи цей етап процесу спеціально розроблено, щоб усунути небезпечний фактор або знизити ймовірність його появи до прийнятного рівня?",
        outcomes: [
          { answer: "ТАК", result: "critical", text: "ККТ" },
          { answer: "НІ", result: "next", text: "Дайте відповідь на додаткове питання" },
        ],
      },
      {
        text: "Чи необхідний контрольний захід на цьому етапі або комбінація заходів, чи втрата контролю на етапі призведе до загрози безпечності продукту?",
        outcomes: [
          { answer: "ТАК", result: "next", text: "Перейдіть до П3" },
          { answer: "НІ", result: "safe", text: "Не ККТ" },
        ],
      },
    ],
  },
  {
    id: "П3",
    questions: [
      {
        text: "Чи може ймовірність виникнення небезпечного фактора перевищити допустимий рівень, чи може небезпечний фактор зрости до неприйнятного рівня?",
        outcomes: [
          { answer: "ТАК", result: "next", text: "Перейдіть до П4" },
          { answer: "НІ", result: "safe", text: "Не ККТ. Стоп" },
        ],
      },
    ],
  },
  {
    id: "П4",
    questions: [
      {
        text: "Чи буде небезпечний фактор усунено на наступному етапі процесу, чи ймовірність його появи знизиться до прийнятного рівня?",
        outcomes: [
          { answer: "ТАК", result: "safe", text: "Не ККТ" },
          { answer: "НІ", result: "critical", text: "ККТ" },
        ],
      },
    ],
  },
];

export default function DecisionTree() {
  return (
    <figure className={styles.tree}>
      <figcaption className={styles.caption}>
        Дерево рішень для визначення критичних контрольних точок (ККТ)
      </figcaption>
      {STEPS.map((step) => (
        <div key={step.id} className={styles.step}>
          <span className={styles.badge}>{step.id}</span>
          <div className={styles.questions}>
            {step.questions.map((question, index) => (
              <div key={question.text} className={index ? styles.extra : undefined}>
                <div className={styles.question}>{question.text}</div>
                <dl className={styles.outcomes}>
                  {question.outcomes.map((outcome) => (
                    <div key={outcome.answer} className={`${styles.outcome} ${styles[outcome.result]}`}>
                      <dt className={styles.answer}>{outcome.answer}</dt>
                      <dd className={styles.result}>{outcome.text}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </div>
      ))}
    </figure>
  );
}
