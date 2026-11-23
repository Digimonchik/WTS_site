import { useTexts } from "../../content/useText";
import { CabinetSection, EmptyState } from "./CabinetLayout";

export default function CoursesSection() {
  const t = useTexts();
  return (
    <CabinetSection title={t("cabinet.tab-courses")} lead={t("cabinet.courses-lead")}>
      <EmptyState title={t("cabinet.courses-empty-title")} text={t("cabinet.courses-empty-text")} />
    </CabinetSection>
  );
}
