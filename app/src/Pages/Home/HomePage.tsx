import HeroCarousel from "./HeroCarousel/HeroCarousel";
import Audience from "./Audience/Audience";
import Main from "../Main/Components/Main/Main";

export default function HomePage() {
  return (
    <>
      <HeroCarousel />
      <Audience />
      <div className="page">
        <Main />
      </div>
    </>
  );
}
