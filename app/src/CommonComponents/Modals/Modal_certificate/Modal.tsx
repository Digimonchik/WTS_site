import React from "react";
import Portal from "./Portal";
type ModalProps = {
    isOpen: boolean;
    onClose: () => void;
    children: React.ReactNode;
};

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, children }) => {
    if (!isOpen) return null;

    return (
        <Portal>
            <div
                className="modal__overlay"
                onClick={onClose}
            >
                <div
                    className="modal__content"
                    onClick={(e) => e.stopPropagation()}
                >
                    {children}
                </div>
            </div>
        </Portal>
    );
};

export default Modal;