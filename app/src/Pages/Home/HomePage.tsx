import HeroCarousel from "./HeroCarousel/HeroCarousel";
import Main from "../Main/Components/Main/Main";

export default function HomePage() {
  return (
    <>
      <HeroCarousel />
      <div className="page">
        <Main />
      </div>
    </>
  );
}
