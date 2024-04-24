import React, { useState, useEffect } from 'react';

const Timer = () => {
  const initialTime = 30 * 60; // 30 минут в секундах
  const [timeLeft, setTimeLeft] = useState(initialTime);

  useEffect(() => {
    const timerInterval = setInterval(() => {
      setTimeLeft(prevTime => {
        const updatedTime = prevTime - 1;
        localStorage.setItem('timer', updatedTime.toString());
        return updatedTime;
      });
    }, 1000);

    const savedTime = localStorage.getItem('timer');
    if (savedTime !== null) {
      setTimeLeft(parseInt(savedTime, 10));
    }

    return () => clearInterval(timerInterval);
  }, []);

  useEffect(() => {
    // Сохраняем текущее время в локальном хранилище при обновлении времени таймера
    localStorage.setItem('timer', timeLeft.toString());
  }, [timeLeft]);

  const formatTime = () => {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div>
      <h1>Таймер</h1>
      <div>Оставшееся время: {formatTime()}</div>
    </div>
  );
};

export default Timer;