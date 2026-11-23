import { useCallback, useEffect, useState } from "react";

import { getApiErrorMessage } from "../../services/CertificatesService";
import { CoursesService } from "../../services/CoursesService";
import type { Course, CourseInput } from "../../services/CoursesService";
import { COURSE_TONES, courseIcon } from "../../data/courseIcons";
import Button from "../../ui/Button/Button";
import CourseForm, { emptyCourse } from "./CourseForm";

import styles from "./AdminCoursesPage.module.scss";

const toInput = (c: Course): CourseInput => ({
  title: c.title,
  kind: c.kind,
  category: c.category,
  tone: c.tone,
  icon: c.icon,
  description: c.description,
  schedule: c.schedule,
  format: c.format,
  price: c.price,
  programUrl: c.programUrl,
  isPublished: c.isPublished,
  sortOrder: c.sortOrder,
});

function CourseRow({ item, onChanged }: { item: Course; onChanged: (message: string) => void }) {
  const [mode, setMode] = useState<"view" | "edit" | "confirm">("view");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async (value: CourseInput) => {
    await CoursesService.update(item.id, value);
    setMode("view");
    onChanged(`Курс «${value.title}» збережено`);
  };

  const togglePublished = async () => {
    setBusy(true);
    setError(null);
    try {
      await CoursesService.update(item.id, { ...toInput(item), isPublished: !item.isPublished });
      onChanged(item.isPublished ? `Курс «${item.title}» сховано` : `Курс «${item.title}» опубліковано`);
    } catch (e) {
      setError(getApiErrorMessage(e, "Не вдалося змінити статус"));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    setError(null);
    try {
      await CoursesService.remove(item.id);
      onChanged(`Курс «${item.title}» видалено`);
    } catch (e) {
      setError(getApiErrorMessage(e, "Не вдалося видалити"));
      setBusy(false);
    }
  };

  if (mode === "edit") {
    return (
      <li className={styles.item}>
        <p className={styles.itemTitle}>Редагування курсу</p>
        <CourseForm initial={toInput(item)} submitLabel="Зберегти зміни" onSubmit={save} onCancel={() => setMode("view")} />
      </li>
    );
  }

  const tone = COURSE_TONES.find((t) => t.id === item.tone);

  return (
    <li className={styles.item}>
      <div className={styles.itemHead}>
        <span className={`${styles.itemIcon} ${styles[`tone-${item.tone}`]}`} aria-hidden="true">
          {courseIcon(item.icon)}
        </span>
        <div className={styles.itemMain}>
          <span className={styles.itemMeta}>
            {item.kind} · {item.category}
            {tone ? <span className="visually-hidden">, колір: {tone.label}</span> : null}
          </span>
          <span className={styles.itemTitle}>{item.title}</span>
          {item.schedule || item.format || item.price ? (
            <span className={styles.itemMeta}>
              {[item.schedule, item.format, item.price].filter(Boolean).join(" · ")}
            </span>
          ) : null}
        </div>
        <span className={item.isPublished ? styles.statusOn : styles.statusOff}>
          {item.isPublished ? "Опубліковано" : "Чернетка"}
        </span>
      </div>

      {mode === "confirm" ? (
        <div className={styles.confirm} role="alertdialog" aria-label="Підтвердження видалення">
          <span>Видалити курс «{item.title}»? Скасувати це буде неможливо.</span>
          <div className={styles.itemActions}>
            <Button size="sm" variant="danger" onClick={remove} disabled={busy}>
              {busy ? "Видаляємо…" : "Так, видалити"}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setMode("view")} disabled={busy}>
              Скасувати
            </Button>
          </div>
        </div>
      ) : (
        <div className={styles.itemActions}>
          <Button size="sm" variant="secondary" onClick={() => setMode("edit")}>
            Редагувати
          </Button>
          <Button size="sm" variant="secondary" onClick={togglePublished} disabled={busy}>
            {item.isPublished ? "Сховати з сайту" : "Опублікувати"}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setMode("confirm")}>
            Видалити
          </Button>
        </div>
      )}

      {error ? (
        <p className={styles.formError} role="alert">
          {error}
        </p>
      ) : null}
    </li>
  );
}

export default function AdminCoursesPage() {
  const [items, setItems] = useState<Course[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [formKey, setFormKey] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      setItems(await CoursesService.listAll());
    } catch (e) {
      setLoadError(getApiErrorMessage(e, "Не вдалося завантажити курси"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const create = async (value: CourseInput) => {
    await CoursesService.create(value);
    setNotice(
      value.isPublished
        ? `Курс «${value.title}» додано й опубліковано`
        : `Курс «${value.title}» додано як чернетку — увімкніть «Показувати на сайті», коли він буде готовий`
    );
    setFormKey((k) => k + 1);
    load();
  };

  const onChanged = (message: string) => {
    setNotice(message);
    load();
  };

  const published = items?.filter((c) => c.isPublished).length ?? 0;

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <h1 className={styles.title}>Курси</h1>
        <p className={styles.lead}>
          Актуальні курси для сторінки «Курси» на сайті. Курс з’являється на сайті, лише коли
          увімкнено «Показувати на сайті». Порядок задає поле «Порядок показу».
        </p>
      </header>

      <section className={styles.card} aria-labelledby="new-course">
        <h2 id="new-course" className={styles.cardTitle}>
          Новий курс
        </h2>
        <CourseForm key={formKey} initial={emptyCourse()} submitLabel="Додати курс" onSubmit={create} />
      </section>

      {notice ? (
        <p className={styles.notice} role="status">
          {notice}
        </p>
      ) : null}

      <section className={styles.listSection} aria-labelledby="courses-list">
        <div className={styles.listHead}>
          <h2 id="courses-list" className={styles.cardTitle}>
            Усі курси
          </h2>
          <span className={styles.counter}>
            {items ? `На сайті ${published} з ${items.length}` : ""}
          </span>
        </div>

        {loadError ? (
          <p className={styles.formError} role="alert">
            {loadError}
          </p>
        ) : null}

        {items && items.length === 0 && !loading ? (
          <p className={styles.empty}>Поки що жодного курсу. Додайте перший у формі вище.</p>
        ) : null}

        <ul className={styles.list} aria-busy={loading}>
          {items?.map((item) => (
            <CourseRow key={item.id} item={item} onChanged={onChanged} />
          ))}
        </ul>
      </section>
    </div>
  );
}
