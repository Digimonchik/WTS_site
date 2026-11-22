import React from "react";
import Information from "../Information/Information";
import Levels from "../Levels/Levels";
import Socials from "../Socials/Socials";

const Main = () => {
  return (
    <div className="main">
      <Levels></Levels>
      <Information></Information>
      <Socials></Socials>
    </div>
  );
};

export default Main;
