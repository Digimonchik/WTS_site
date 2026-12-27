import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import type { AppDispatch, RootState } from "../../store/ReduxStore";
import { removeOverride, setOverride } from "../../store/ReduxStore/contentSlice";
import { ContentService } from "../../services/ContentService";
import type { ContentEntry } from "../../services/ContentService";
import { getApiErrorMessage } from "../../services/CertificatesService";
import { TEXTS, TEXT_KEYS } from "../../content/texts";
import type { TextEntry, TextKey } from "../../content/texts";
import Button from "../../ui/Button/Button";
import Field from "../../ui/Field/Field";
import TextArea from "../../ui/TextArea/TextArea";

import styles from "./AdminContentPage.module.scss";

const SECTION_TITLES: Record<string, string> = {
  header: "Шапка",
  footer: "Підвал",
  home: "Головна",
  about: "Про школу",
  auth: "Вхід і реєстрація",
  cabinet: "Особистий кабінет",
  courses: "Курси",
  course: "Сторінка курсу",
  programs: "Програми",
  check: "Перевірка сертифіката",
  library: "Корисні матеріали",
  legal: "Юридичні сторінки",
  contacts: "Контакти й реквізити",
  "not-found": "Сторінка 404",
  general: "Загальне",
};

const sectionTitle = (s: string) => SECTION_TITLES[s] ?? s;

const formatDate = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleString("uk-UA", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

type Status = { kind: "ok" | "error"; text: string } | null;

function TextRow({
  textKey,
  override,
  updatedAt,
  onSaved,
}: {
  textKey: TextKey;
  override: string | undefined;
  updatedAt: string | undefined;
  onSaved: (entry: ContentEntry | null) => void;
}) {
  const dispatch = useDispatch<AppDispatch>();
  const def: TextEntry = TEXTS[textKey];
  const current = override ?? def.value;
  const [draft, setDraft] = useState(current);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  useEffect(() => {
    setDraft(current);
  }, [current]);

  const dirty = draft !== current;
  const overridden = override !== undefined;

  const save = async () => {
    setBusy(true);
    setStatus(null);
    try {
      const entry = await ContentService.save(textKey, draft, def.section, def.note);
      dispatch(setOverride({ key: textKey, value: entry.value }));
      onSaved(entry);
      setStatus({ kind: "ok", text: "Збережено" });
    } catch (e) {
      setStatus({ kind: "error", text: getApiErrorMessage(e, "Не вдалося зберегти") });
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    setBusy(true);
    setStatus(null);
    try {
      await ContentService.reset(textKey);
      dispatch(removeOverride(textKey));
      onSaved(null);
      setStatus({ kind: "ok", text: "Повернуто текст за замовчуванням" });
    } catch (e) {
      setStatus({ kind: "error", text: getApiErrorMessage(e, "Не вдалося скинути") });
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className={styles.row}>
      <div className={styles.rowHead}>
        <code className={styles.key}>{textKey}</code>
        {overridden ? (
          <span className={styles.badge}>
            Змінено{updatedAt ? ` · ${formatDate(updatedAt)}` : ""}
          </span>
        ) : (
          <span className={styles.badgeMuted}>За замовчуванням</span>
        )}
      </div>

      <TextArea
        label={def.note ?? "Текст"}
        value={draft}
        onChange={(e) => {
          setDraft(e.target.value);
          setStatus(null);
        }}
        hint={overridden ? `У коді: ${def.value}` : undefined}
      />

      <div className={styles.actions}>
        <Button size="sm" onClick={save} disabled={!dirty || busy}>
          Зберегти
        </Button>
        {dirty ? (
          <Button size="sm" variant="ghost" onClick={() => setDraft(current)} disabled={busy}>
            Скасувати
          </Button>
        ) : null}
        {overridden ? (
          <Button size="sm" variant="secondary" onClick={reset} disabled={busy}>
            Скинути
          </Button>
        ) : null}
        {status ? (
          <span
            className={status.kind === "ok" ? styles.ok : styles.error}
            role={status.kind === "error" ? "alert" : "status"}
          >
            {status.text}
          </span>
        ) : null}
      </div>
    </li>
  );
}

export default function AdminContentPage() {
  const dispatch = useDispatch<AppDispatch>();
  const overrides = useSelector((state: RootState) => state.content.overrides);
  const [entries, setEntries] = useState<Record<string, ContentEntry>>({});
  const [loadError, setLoadError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    ContentService.getEntries()
      .then((items) => setEntries(Object.fromEntries(items.map((i) => [i.key, i]))))
      .catch((e) => setLoadError(getApiErrorMessage(e, "Не вдалося завантажити тексти")));
  }, []);

  const q = query.trim().toLowerCase();

  const sections = useMemo(() => {
    const matches = (key: TextKey) => {
      if (!q) return true;
      const t: TextEntry = TEXTS[key];
      return [key, t.value, t.note ?? "", overrides[key] ?? ""].some((s) =>
        s.toLowerCase().includes(q)
      );
    };
    const grouped = new Map<string, TextKey[]>();
    for (const key of TEXT_KEYS) {
      if (!matches(key)) continue;
      const s = TEXTS[key].section;
      grouped.set(s, [...(grouped.get(s) ?? []), key]);
    }
    return [...grouped.entries()];
  }, [q, overrides]);

  const orphans = Object.keys(overrides).filter((k) => !(k in TEXTS));
  const overriddenCount = TEXT_KEYS.filter((k) => overrides[k] !== undefined).length;
  const shown = sections.reduce((n, [, keys]) => n + keys.length, 0);

  const handleSaved = (key: string) => (entry: ContentEntry | null) => {
    setEntries((prev) => {
      const next = { ...prev };
      if (entry) next[key] = entry;
      else delete next[key];
      return next;
    });
  };

  const resetOrphan = async (key: string) => {
    try {
      await ContentService.reset(key);
      dispatch(removeOverride(key));
      handleSaved(key)(null);
    } catch (e) {
      setLoadError(getApiErrorMessage(e, "Не вдалося видалити"));
    }
  };

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <h1 className={styles.title}>Тексти сайту</h1>
        <p className={styles.lead}>
          Зміни з’являються на сайті одразу після збереження. «Скинути»
          повертає текст, закладений у коді.
        </p>
        <p className={styles.counters}>
          Усього {TEXT_KEYS.length} · змінено {overriddenCount}
          {q ? ` · знайдено ${shown}` : ""}
        </p>
      </header>

      <div className={styles.search}>
        <Field
          label="Пошук"
          placeholder="Ключ, текст або підказка"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {loadError ? (
        <p className={styles.error} role="alert">
          {loadError}
        </p>
      ) : null}

      {sections.length === 0 ? (
        <p className={styles.empty}>Нічого не знайдено.</p>
      ) : (
        sections.map(([section, keys]) => (
          <section key={section} className={styles.section}>
            <h2 className={styles.sectionTitle}>{sectionTitle(section)}</h2>
            <ul className={styles.list}>
              {keys.map((key) => (
                <TextRow
                  key={key}
                  textKey={key}
                  override={overrides[key]}
                  updatedAt={entries[key]?.updatedAt}
                  onSaved={handleSaved(key)}
                />
              ))}
            </ul>
          </section>
        ))
      )}

      {orphans.length > 0 ? (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Ключі, яких немає в коді</h2>
          <p className={styles.lead}>
            Ці тексти збережені в базі, але сайт їх більше не використовує —
            найімовірніше, ключ перейменували. Їх можна безпечно видалити.
          </p>
          <ul className={styles.list}>
            {orphans.map((key) => (
              <li key={key} className={styles.row}>
                <div className={styles.rowHead}>
                  <code className={styles.key}>{key}</code>
                </div>
                <p className={styles.orphanValue}>{overrides[key]}</p>
                <div className={styles.actions}>
                  <Button size="sm" variant="secondary" onClick={() => resetOrphan(key)}>
                    Видалити
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
