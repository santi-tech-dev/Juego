import { useEffect, useRef, useState } from 'react';

interface UseCountdownOptions {
  initialSeconds: number;
  questionKey: string;
  paused: boolean;
  onExpire: () => void;
}

export function useCountdown({ initialSeconds, questionKey, paused, onExpire }: UseCountdownOptions) {
  const [secondsLeft, setSecondsLeft] = useState<number>(initialSeconds);
  const expiredRef = useRef<boolean>(false);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  useEffect(() => {
    setSecondsLeft(initialSeconds);
    expiredRef.current = false;
  }, [initialSeconds, questionKey]);

  useEffect(() => {
    if (paused) return;

    if (secondsLeft <= 0) {
      if (!expiredRef.current) {
        expiredRef.current = true;
        onExpireRef.current();
      }
      return;
    }

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [paused, secondsLeft, questionKey]);

  return {
    secondsLeft,
    isWarning: secondsLeft <= 5 && secondsLeft > 0,
    isExpired: secondsLeft === 0,
  };
}
