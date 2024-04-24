import React, { useState } from 'react';

const DropdownMenu = () => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const handleMenuItemClick = (item) => {
    console.log(`Выбран пункт: ${item}`);
    setIsOpen(false);
  };

  return (
    <div className="dropdown-menu">
      <button className="menu-button" onClick={toggleMenu}>
        Открыть меню
      </button>
      {isOpen && (
        <ul className="menu-items">
          <li className="menu-item" onClick={() => handleMenuItemClick('Пункт 1')}>
            Пункт 1
          </li>
          <li className="menu-item" onClick={() => handleMenuItemClick('Пункт 2')}>
            Пункт 2
          </li>
          <li className="menu-item" onClick={() => handleMenuItemClick('Пункт 3')}>
            Пункт 3
          </li>
        </ul>
      )}
    </div>
  );
};

export default DropdownMenu;