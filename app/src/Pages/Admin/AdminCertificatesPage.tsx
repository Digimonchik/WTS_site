import { useCallback, useEffect, useRef, useState } from "react";

import { CertificatesService, getApiErrorMessage } from "../../services/CertificatesService";
import type {
  Certificate,
  CertificateInput,
  CertificatePage,
} from "../../services/CertificatesService";
import Button from "../../ui/Button/Button";
import Field from "../../ui/Field/Field";
import CertificateForm, { emptyCertificate, nextNumber } from "./CertificateForm";
import type { CertificateFormHandle } from "./CertificateForm";

import styles from "./AdminCertificatesPage.module.scss";

const LIMIT = 20;

const label = (c: Pick<Certificate, "seria" | "number">) => `${c.seria} ${c.number}`;

function CertificateRow({
  item,
  onChanged,
}: {
  item: Certificate;
  onChanged: (message: string) => void;
}) {
  const [mode, setMode] = useState<"view" | "edit" | "confirm">("view");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async (value: CertificateInput) => {
    await CertificatesService.update({ id: item.id, ...value });
    setMode("view");
    onChanged(`Сертифікат ${label(value)} оновлено`);
  };

  const remove = async () => {
    setBusy(true);
    setError(null);
    try {
      await CertificatesService.remove(item.id);
      onChanged(`Сертифікат ${label(item)} видалено`);
    } catch (e) {
      setError(getApiErrorMessage(e, "Не вдалося видалити"));
      setBusy(false);
    }
  };

  if (mode === "edit") {
    return (
      <li className={styles.item}>
        <p className={styles.itemTitle}>Редагування {label(item)}</p>
        <CertificateForm
          initial={{
            name: item.name,
            bearer: item.bearer,
            seria: item.seria,
            number: item.number,
            date: item.date,
            description: item.description,
          }}
          submitLabel="Зберегти зміни"
          onSubmit={save}
          onCancel={() => setMode("view")}
        />
      </li>
    );
  }

  return (
    <li className={styles.item}>
      <div className={styles.itemHead}>
        <span className={styles.itemTitle}>{label(item)}</span>
        <span className={styles.itemDate}>{item.date}</span>
      </div>
      <p className={styles.itemBearer}>{item.bearer}</p>
      <p className={styles.itemName}>{item.name}</p>
      <p className={styles.itemDescription}>{item.description}</p>

      {mode === "confirm" ? (
        <div className={styles.confirm} role="alertdialog" aria-label="Підтвердження видалення">
          <span>
            Видалити сертифікат {label(item)}? Скасувати це буде неможливо.
          </span>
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

export default function AdminCertificatesPage() {
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<CertificatePage | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const formRef = useRef<CertificateFormHandle>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(query.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      setData(await CertificatesService.list(page, LIMIT, search));
    } catch (e) {
      setLoadError(getApiErrorMessage(e, "Не вдалося завантажити сертифікати"));
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    load();
  }, [load]);

  const create = async (value: CertificateInput) => {
    await CertificatesService.add(value);
    setNotice(`Сертифікат ${label(value)} додано. Форма готова для наступного з тієї ж групи.`);
    load();
  };

  const afterCreate = (value: CertificateInput): CertificateInput => {
    setTimeout(() => formRef.current?.focusBearer(), 0);
    return { ...value, bearer: "", number: nextNumber(value.number) };
  };

  const onChanged = (message: string) => {
    setNotice(message);
    load();
  };

  const pages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <h1 className={styles.title}>Сертифікати</h1>
        <p className={styles.lead}>
          Тут додаються сертифікати, які потім перевіряють на сайті за серією та
          номером. Після додавання форма зберігає курс, дату й опис і підставляє
          наступний номер — зручно вносити цілу групу підряд.
        </p>
      </header>

      <section className={styles.card} aria-labelledby="new-certificate">
        <h2 id="new-certificate" className={styles.cardTitle}>
          Новий сертифікат
        </h2>
        <CertificateForm
          ref={formRef}
          initial={emptyCertificate()}
          submitLabel="Додати сертифікат"
          onSubmit={create}
          afterSuccess={afterCreate}
        />
      </section>

      {notice ? (
        <p className={styles.notice} role="status">
          {notice}
        </p>
      ) : null}

      <section className={styles.listSection} aria-labelledby="registry">
        <div className={styles.listHead}>
          <h2 id="registry" className={styles.cardTitle}>
            Реєстр
          </h2>
          <span className={styles.counter}>
            {data ? (search ? `Знайдено ${data.total}` : `Усього ${data.total}`) : ""}
          </span>
        </div>

        <div className={styles.search}>
          <Field
            label="Пошук"
            placeholder="Серія, номер, прізвище або назва курсу"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {loadError ? (
          <p className={styles.formError} role="alert">
            {loadError}
          </p>
        ) : null}

        {data && data.items.length === 0 && !loading ? (
          <p className={styles.empty}>
            {search ? "Нічого не знайдено." : "Поки що жодного сертифіката."}
          </p>
        ) : null}

        <ul className={styles.list} aria-busy={loading}>
          {data?.items.map((item) => (
            <CertificateRow key={item.id} item={item} onChanged={onChanged} />
          ))}
        </ul>

        {pages > 1 ? (
          <nav className={styles.pager} aria-label="Сторінки реєстру">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1 || loading}
            >
              Назад
            </Button>
            <span className={styles.counter}>
              Сторінка {page} з {pages}
            </span>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setPage((p) => Math.min(pages, p + 1))}
              disabled={page >= pages || loading}
            >
              Далі
            </Button>
          </nav>
        ) : null}
      </section>
    </div>
  );
}
