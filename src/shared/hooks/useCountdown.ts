import {useEffect, useState} from 'react';

export function useCountdown(targetTimestamp: number | null): number {
  const [secondsLeft, setSecondsLeft] = useState(() =>
    computeSecondsLeft(targetTimestamp),
  );

  useEffect(() => {
    setSecondsLeft(computeSecondsLeft(targetTimestamp));
    if (!targetTimestamp) {
      return;
    }
    const id = setInterval(() => {
      setSecondsLeft(prev => {
        const next = computeSecondsLeft(targetTimestamp);
        if (next === 0 && prev === 0) {
          clearInterval(id);
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [targetTimestamp]);

  return secondsLeft;
}

function computeSecondsLeft(target: number | null): number {
  if (!target) {
    return 0;
  }
  return Math.max(0, Math.ceil((target - Date.now()) / 1000));
}
