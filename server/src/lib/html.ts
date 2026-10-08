const ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** Экранирует пользовательский ввод перед подстановкой в HTML письма. */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => ENTITIES[ch] ?? ch);
}

/** Однострочное значение для темы письма: без переводов строк. */
export function singleLine(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}
