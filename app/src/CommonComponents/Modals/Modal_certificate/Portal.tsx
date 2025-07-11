import React, { ReactNode } from "react";
import ReactDOM from "react-dom";

type PortalProps = {
    children: ReactNode;
};

const Portal: React.FC<PortalProps> = ({ children }) => {
    return ReactDOM.createPortal(
        children,
        document.getElementById("portal-root") as HTMLElement
    );
};

export default Portal;