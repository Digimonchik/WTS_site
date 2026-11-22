import HeroCarousel from "./HeroCarousel/HeroCarousel";
import Audience from "./Audience/Audience";
import Programs from "./Programs/Programs";
import Steps from "./Steps/Steps";
import CertificateCheck from "./CertificateCheck/CertificateCheck";
import Materials from "./Materials/Materials";
import Faq from "./Faq/Faq";
import Socials from "./Socials/Socials";
import FinalCta from "./FinalCta/FinalCta";
import Main from "../Main/Components/Main/Main";

import styles from "./HomePage.module.scss";

export default function HomePage() {
  return (
    <div className={styles.page}>
      <HeroCarousel />
      <Audience />
      <Programs />
      <Steps />
      <CertificateCheck />
      <Materials />
      <Faq />
      <Socials />
      <FinalCta />
      <div className="page">
        <Main />
      </div>
    </div>
  );
}
