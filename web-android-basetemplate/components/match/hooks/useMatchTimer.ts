import { useEffect, useMemo, useState } from 'react';

import { SESSION_TIME } from '@/components/match/constants/matchConfig';

type Props = {
  onTimeEnd: () => void;
};

export function useMatchTimer({ onTimeEnd }: Props) {
  const [secondsLeft, setSecondsLeft] = useState(SESSION_TIME);
  const [running, setRunning] = useState(false);

  const timerText = useMemo(() => {
    const mins = Math.floor(secondsLeft / 60);
    const secs = secondsLeft % 60;

    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }, [secondsLeft]);

  useEffect(() => {
    if (!running) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          onTimeEnd();
          return 0;
        }

        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [running, onTimeEnd]);

  const toggleTimer = () => {
    setRunning((prev) => !prev);
  };

  const stopTimer = () => {
    setRunning(false);
  };

  const resetTimer = () => {
    setSecondsLeft(SESSION_TIME);
    setRunning(false);
  };

  return {
    secondsLeft,
    timerText,
    running,
    toggleTimer,
    stopTimer,
    resetTimer,
  };
}