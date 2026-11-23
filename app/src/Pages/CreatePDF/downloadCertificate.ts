import { createElement } from "react";
import type { ReactElement } from "react";
import type { DocumentProps } from "@react-pdf/renderer";

export async function downloadCertificatePdf(bearer: string, testName: string) {
  const [{ pdf }, { default: CertificateDocument }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("./CertificateDocument"),
  ]);
  const document = createElement(CertificateDocument, { bearer, testName }) as unknown as ReactElement<DocumentProps>;
  const blob = await pdf(document).toBlob();
  const url = URL.createObjectURL(blob);
  const link = window.document.createElement("a");
  link.href = url;
  link.download = "certificate.pdf";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
