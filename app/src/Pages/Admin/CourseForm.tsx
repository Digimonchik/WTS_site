import { useState } from "react";
import type { FormEvent } from "react";

import { getApiErrorMessage } from "../../services/CertificatesService";
import { getCourseFieldErrors } from "../../services/CoursesService";
import type { CourseFieldErrors, CourseInput } from "../../services/CoursesService";
import { COURSE_ICONS, COURSE_TONES, courseIcon } from "../../data/courseIcons";
import Button from "../../ui/Button/Button";
import Field from "../../ui/Field/Field";
import TextArea from "../../ui/TextArea/TextArea";
import CourseCard from "../../ui/CourseCard/CourseCard";
import { ArrowUpRightIcon } from "../../assets/icons";

import styles from "./AdminCoursesPage.module.scss";

export const emptyCourse = (): CourseInput => ({
  title: "",
  kind: "Підвищення кваліфікації",
  category: "",
  tone: "one",
  icon: "gear",
  description: "",
  schedule: "",
  format: "",
  price: "",
  programUrl: "",
  isPublished: false,
  sortOrder: 0,
});

function validate(v: CourseInput): CourseFieldErrors {
  const e: CourseFieldErrors = {};
  if (!v.title.trim()) e.title = "Вкажіть назву курсу";
  if (!v.kind.trim()) e.kind = "Вкажіть тип навчання";
  if (!v.category.trim()) e.category = "Вкажіть категорію";
  const url = v.programUrl.trim();
  if (url && !/^https?:\/\/\S+$/i.test(url) && !/^\/\S*$/.test(url)) {
    e.programUrl = "Посилання має починатися з https:// або /";
  }
  if (!Number.isInteger(v.sortOrder) || v.sortOrder < 0 || v.sortOrder > 10000) {
    e.sortOrder = "Ціле число від 0 до 10000";
  }
  return e;
}

const TEXT_KEYS = ["title", "kind", "category", "description", "schedule", "format", "price", "programUrl"] as const;

interface Props {
  initial: CourseInput;
  submitLabel: string;
  onSubmit: (value: CourseInput) => Promise<void>;
  onCancel?: () => void;
  resetAfterSubmit?: boolean;
}

export default function CourseForm({ initial, submitLabel, onSubmit, onCancel, resetAfterSubmit }: Props) {
  const [value, setValue] = useState<CourseInput>(initial);
  const [errors, setErrors] = useState<CourseFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof CourseInput>(key: K, next: CourseInput[K]) => {
    setValue((prev) => ({ ...prev, [key]: next }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
    setFormError(null);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed: CourseInput = { ...value };
    for (const key of TEXT_KEYS) trimmed[key] = value[key].trim();
    const local = validate(trimmed);
    if (Object.keys(local).length > 0) {
      setErrors(local);
      return;
    }
    setSaving(true);
    try {
      await onSubmit(trimmed);
      if (resetAfterSubmit) {
        setValue(emptyCourse());
        setErrors({});
      }
    } catch (e) {
      const fields = getCourseFieldErrors(e);
      if (Object.keys(fields).length > 0) setErrors(fields);
      else setFormError(getApiErrorMessage(e, "Не вдалося зберегти курс"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <div className={styles.formLayout}>
        <div className={styles.formGrid}>
          <div className={styles.full}>
            <Field
              label="Назва курсу"
              placeholder="Особливості кухонь народів світу"
              value={value.title}
              onChange={(e) => set("title", e.target.value)}
              error={errors.title}
            />
          </div>
          <Field
            label="Тип навчання"
            placeholder="Підвищення кваліфікації"
            value={value.kind}
            onChange={(e) => set("kind", e.target.value)}
            error={errors.kind}
          />
          <Field
            label="Категорія"
            placeholder="Кухні світу"
            value={value.category}
            onChange={(e) => set("category", e.target.value)}
            error={errors.category}
          />

          <fieldset className={`${styles.full} ${styles.choice}`}>
            <legend className={styles.choiceLegend}>Колір картки</legend>
            <div className={styles.choiceRow}>
              {COURSE_TONES.map((tone) => (
                <label key={tone.id} className={styles.option}>
                  <input
                    type="radio"
                    name="tone"
                    value={tone.id}
                    checked={value.tone === tone.id}
                    onChange={() => set("tone", tone.id)}
                  />
                  <span className={`${styles.swatch} ${styles[`tone-${tone.id}`]}`} aria-hidden="true" />
                  {tone.label}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className={`${styles.full} ${styles.choice}`}>
            <legend className={styles.choiceLegend}>Іконка</legend>
            <div className={styles.iconGrid}>
              {COURSE_ICONS.map((icon) => (
                <label key={icon.id} className={styles.iconOption}>
                  <input
                    type="radio"
                    name="icon"
                    value={icon.id}
                    checked={value.icon === icon.id}
                    onChange={() => set("icon", icon.id)}
                  />
                  <span className={styles.iconPreview} aria-hidden="true">
                    {icon.icon}
                  </span>
                  <span className={styles.iconLabel}>{icon.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className={styles.full}>
            <TextArea
              label="Короткий опис"
              hint="Необов’язково. До 1000 символів."
              value={value.description}
              onChange={(e) => set("description", e.target.value)}
              error={errors.description}
              rows={3}
            />
          </div>
          <Field
            label="Дати або тривалість"
            placeholder="07–18 вересня 2026"
            optionalText="необов’язково"
            value={value.schedule}
            onChange={(e) => set("schedule", e.target.value)}
            error={errors.schedule}
          />
          <Field
            label="Формат"
            placeholder="Онлайн"
            optionalText="необов’язково"
            value={value.format}
            onChange={(e) => set("format", e.target.value)}
            error={errors.format}
          />
          <Field
            label="Вартість"
            placeholder="4 500 грн"
            optionalText="необов’язково"
            value={value.price}
            onChange={(e) => set("price", e.target.value)}
            error={errors.price}
          />
          <div className={styles.full}>
            <Field
              label="Посилання на програму"
              placeholder="https://… або /programs"
              optionalText="необов’язково"
              hint="Кнопка «Переглянути програму» з’явиться, якщо вказати посилання."
              value={value.programUrl}
              onChange={(e) => set("programUrl", e.target.value)}
              error={errors.programUrl}
            />
          </div>
          <Field
            label="Порядок показу"
            type="number"
            min={0}
            max={10000}
            hint="Менше число — вище в списку"
            value={String(value.sortOrder)}
            onChange={(e) => set("sortOrder", Number(e.target.value))}
            error={errors.sortOrder}
          />
          <label className={styles.publish}>
            <input
              type="checkbox"
              checked={value.isPublished}
              onChange={(e) => set("isPublished", e.target.checked)}
            />
            Показувати на сайті
          </label>
        </div>

        <aside className={styles.preview} aria-label="Як виглядатиме картка">
          <p className={styles.previewLabel}>Як виглядатиме на сайті</p>
          <CourseCard
            level={value.tone}
            eyebrow={value.kind || "Тип навчання"}
            category={value.category || "Категорія"}
            title={value.title || "Назва курсу"}
            icon={courseIcon(value.icon)}
            actionLabel="Переглянути програму"
            actionIcon={<ArrowUpRightIcon />}
          />
        </aside>
      </div>

      {formError ? (
        <p className={styles.formError} role="alert">
          {formError}
        </p>
      ) : null}

      <div className={styles.formActions}>
        <Button type="submit" disabled={saving}>
          {saving ? "Зберігаємо…" : submitLabel}
        </Button>
        {onCancel ? (
          <Button type="button" variant="ghost" onClick={onCancel} disabled={saving}>
            Скасувати
          </Button>
        ) : null}
      </div>
    </form>
  );
}
