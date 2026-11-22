import HeroCarousel from "./HeroCarousel/HeroCarousel";
import Audience from "./Audience/Audience";
import Programs from "./Programs/Programs";
import Steps from "./Steps/Steps";
import Main from "../Main/Components/Main/Main";

export default function HomePage() {
  return (
    <>
      <HeroCarousel />
      <Audience />
      <Programs />
      <Steps />
      <div className="page">
        <Main />
      </div>
    </>
  );
}
