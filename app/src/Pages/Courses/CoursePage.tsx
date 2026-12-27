import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import axios from "axios";

import { useTexts } from "../../content/useText";
import { applyHead } from "../../seo/applyHead";
import { COURSE_NOT_FOUND_PAGE, pageForCourse } from "../../seo/pages";
import { courseIcon } from "../../data/courseIcons";
import { CoursesService } from "../../services/CoursesService";
import type { PublicCourse } from "../../services/CoursesService";
import EnrollService from "../../services/EnrollService";
import type { RootState } from "../../store/ReduxStore";
import Button, { buttonClassName } from "../../ui/Button/Button";
import Field from "../../ui/Field/Field";
import TextArea from "../../ui/TextArea/TextArea";
import Modal from "../../ui/Modal/Modal";
import PageLoader from "../../ui/PageLoader/PageLoader";
import { ArrowRightIcon, ArrowUpRightIcon } from "../../assets/icons";
import certificate640 from "../../assets/images/home/certificate-landscape-640.webp";
import certificate1280 from "../../assets/images/home/certificate-landscape-1280.webp";

import styles from "./CoursePage.module.scss";

type State =
  | { status: "loading" }
  | { status: "missing" }
  | { status: "error" }
  | { status: "ready"; course: PublicCourse };

type FieldName = "name" | "email" | "phone";
type Errors = Partial<Record<FieldName, string>>;
type Send = "idle" | "sending" | "sent" | "failed" | "limited";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[\d\s()-]{7,}$/;

const TONE_CLASS = { one: styles.toneOne, two: styles.toneTwo, three: styles.toneThree };

export default function CoursePage() {
  const t = useTexts();
  const { id } = useParams();
  const userInfo = useSelector((state: RootState) => state.auth.userInfo);
  const [state, setState] = useState<State>({ status: "loading" });

  const [form, setForm] = useState(() => ({
    name: [userInfo.lastName, userInfo.firstName].filter(Boolean).join(" "),
    email: userInfo.email ?? "",
    phone: userInfo.phone ?? "",
    message: "",
  }));
  const [errors, setErrors] = useState<Errors>({});
  const [send, setSend] = useState<Send>("idle");
  const inputs = useRef<Partial<Record<FieldName, HTMLInputElement | null>>>({});
  const submitRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const courseId = Number(id);
    if (!Number.isInteger(courseId) || courseId <= 0) {
      setState({ status: "missing" });
      return;
    }
    let alive = true;
    setState({ status: "loading" });
    CoursesService.get(courseId)
      .then((course) => alive && setState({ status: "ready", course }))
      .catch((e) => {
        if (!alive) return;
        const code = axios.isAxiosError(e) ? e.response?.status : undefined;
        setState({ status: code === 404 || code === 400 ? "missing" : "error" });
      });
    return () => {
      alive = false;
    };
  }, [id]);

  useEffect(() => {
    if (state.status === "ready") applyHead(pageForCourse(state.course));
    if (state.status === "missing") applyHead(COURSE_NOT_FOUND_PAGE);
  }, [state]);

  if (state.status === "loading") return <PageLoader label={t("general.loading")} />;

  if (state.status !== "ready") {
    const missing = state.status === "missing";
    return (
      <div className={styles.page}>
        <section className={styles.message}>
          <h1 className={styles.messageTitle}>{t(missing ? "course.not-found-title" : "course.error-title")}</h1>
          <p className={styles.messageText}>{t(missing ? "course.not-found-text" : "course.error-text")}</p>
          <Link to="/courses" className={buttonClassName({ variant: "secondary" })}>
            {t("course.to-courses")}
          </Link>
        </section>
      </div>
    );
  }

  const { course } = state;
  const facts = [
    { label: t("course.schedule"), value: course.schedule },
    { label: t("course.format"), value: course.format },
    { label: t("course.price"), value: course.price || t("course.price-fallback") },
  ].filter((fact) => fact.value);

  const steps = [
    { title: t("course.step-1-title"), text: t("course.step-1-text") },
    { title: t("course.step-2-title"), text: t("course.step-2-text") },
    { title: t("course.step-3-title"), text: t("course.step-3-text") },
    { title: t("course.step-4-title"), text: t("course.step-4-text") },
  ];

  const update = (name: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (name !== "message") setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const next: Errors = {};
    if (!form.name.trim()) next.name = t("course.required");
    if (!EMAIL.test(form.email.trim())) next.email = t("course.email-invalid");
    if (!PHONE.test(form.phone.trim())) next.phone = t("course.phone-invalid");
    setErrors(next);
    const first = (["name", "email", "phone"] as FieldName[]).find((key) => next[key]);
    if (first) {
      inputs.current[first]?.focus();
      return;
    }

    setSend("sending");
    try {
      await EnrollService.send({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        message: form.message.trim(),
        courseName: [course.title, course.schedule].filter(Boolean).join(", "),
      });
      setSend("sent");
      setForm((prev) => ({ ...prev, message: "" }));
    } catch (e) {
      const code = axios.isAxiosError(e) ? e.response?.status : undefined;
      setSend(code === 429 ? "limited" : "failed");
    }
  };

  const modalTitle =
    send === "sending" ? t("course.sending-title") : send === "sent" ? t("course.sent-title") : t("course.failed-title");
  const modalText =
    send === "sending"
      ? t("course.sending-text")
      : send === "sent"
        ? t("course.sent-text")
        : send === "limited"
          ? t("course.too-many-text")
          : t("course.failed-text");

  return (
    <div className={styles.page}>
      <nav className={styles.crumbsWrap} aria-label={t("course.breadcrumbs")}>
        <ol className={styles.crumbs}>
          <li>
            <Link to="/courses" className={styles.crumbLink}>
              {t("course.back")}
            </Link>
          </li>
          <li aria-current="page">{course.title}</li>
        </ol>
      </nav>

      <header className={`${styles.hero} ${TONE_CLASS[course.tone]}`}>
        <div className={styles.heroText}>
          <p className={styles.heroEyebrow}>
            {course.kind} · {course.category}
          </p>
          <h1 className={styles.heroTitle}>{course.title}</h1>
        </div>
        <span className={styles.heroIcon} aria-hidden="true">
          {courseIcon(course.icon)}
        </span>
      </header>

      <div className={styles.layout}>
        <div className={styles.main}>
          {facts.length ? (
            <dl className={styles.facts}>
              {facts.map((fact) => (
                <div key={fact.label} className={styles.fact}>
                  <dt className={styles.factLabel}>{fact.label}</dt>
                  <dd className={styles.factValue}>{fact.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}

          {course.description ? (
            <section className={styles.about} aria-labelledby="course-about">
              <h2 id="course-about" className={styles.sectionTitle}>
                {t("course.about")}
              </h2>
              <p className={styles.description}>{course.description}</p>
            </section>
          ) : null}

          {course.programUrl ? (
            <a
              href={course.programUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${buttonClassName({ variant: "secondary" })} ${styles.program}`}
            >
              {t("course.program")}
              <span className="visually-hidden"> {t("course.new-tab")}</span>
              <span className={styles.programIcon} aria-hidden="true">
                <ArrowUpRightIcon />
              </span>
            </a>
          ) : null}
        </div>

        <div className={styles.extra}>
          <section className={styles.steps} aria-labelledby="course-steps">
            <h2 id="course-steps" className={styles.sectionTitle}>
              {t("course.steps-title")}
            </h2>
            <ol className={styles.stepList}>
              {steps.map((step, index) => (
                <li key={step.title} className={styles.step}>
                  <span className={`${styles.stepNumber} ${TONE_CLASS[course.tone]}`} aria-hidden="true">
                    {index + 1}
                  </span>
                  <span className={styles.stepTitle}>{step.title}</span>
                  <span className={styles.stepText}>{step.text}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className={styles.doc} aria-labelledby="course-doc">
            <img
              className={styles.docImage}
              src={certificate640}
              srcSet={`${certificate640} 640w, ${certificate1280} 1280w`}
              sizes="(min-width: 768px) 240px, 100vw"
              width={1280}
              height={905}
              alt={t("course.doc-image-alt")}
              loading="lazy"
              decoding="async"
            />
            <div className={styles.docBody}>
              <h2 id="course-doc" className={styles.sectionTitle}>
                {t("course.doc-title")}
              </h2>
              <p className={styles.docText}>{t("course.doc-text")}</p>
              <Link to="/sertificates" className={styles.docLink}>
                {t("course.doc-link")}
                <span className={styles.programIcon} aria-hidden="true">
                  <ArrowRightIcon />
                </span>
              </Link>
            </div>
          </section>
        </div>

        <section className={styles.formCard} aria-labelledby="course-form-title">
          <h2 id="course-form-title" className={styles.sectionTitle}>
            {t("course.form-title")}
          </h2>
          <p className={styles.formLead}>{t("course.form-lead")}</p>
          <form className={styles.form} onSubmit={submit} noValidate>
            <Field
              ref={(el) => {
                inputs.current.name = el;
              }}
              label={t("course.name")}
              autoComplete="name"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              error={errors.name}
              required
            />
            <Field
              ref={(el) => {
                inputs.current.email = el;
              }}
              label={t("course.email")}
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              error={errors.email}
              required
            />
            <Field
              ref={(el) => {
                inputs.current.phone = el;
              }}
              label={t("course.phone")}
              type="tel"
              autoComplete="tel"
              placeholder="+380 67 123 45 67"
              value={form.phone}
              onChange={(e) => update("phone", e.target.value)}
              error={errors.phone}
              required
            />
            <TextArea
              label={
                <>
                  {t("course.message")} <span className={styles.optional}>{t("course.optional")}</span>
                </>
              }
              rows={3}
              maxLength={2000}
              value={form.message}
              onChange={(e) => update("message", e.target.value)}
            />
            <Button ref={submitRef} type="submit" variant="cta" size="lg" fullWidth disabled={send === "sending"}>
              {t("course.submit")}
            </Button>
          </form>
        </section>
      </div>

      <Modal
        open={send !== "idle"}
        onClose={() => setSend("idle")}
        tone={send === "sending" ? "loading" : send === "sent" ? "success" : "error"}
        dismissible={send !== "sending"}
        title={modalTitle}
        closeLabel={t("check.close")}
        onAfterClose={() => submitRef.current?.focus()}
        actions={
          send === "sending" ? undefined : (
            <Button variant="secondary" size="sm" onClick={() => setSend("idle")}>
              {t("course.ok")}
            </Button>
          )
        }
      >
        <p>{modalText}</p>
      </Modal>
    </div>
  );
}
