import React, { useEffect, useRef, useState } from 'react';

interface TimerProps {
  isRunning: boolean;
  initialSeconds?: number;
  onTick?: (seconds: number) => void;
  onPause?: (seconds: number) => void;
  onResume?: (seconds: number) => void;
  onReset?: () => void;
}

export const Timer: React.FC<TimerProps> = ({
  isRunning,
  initialSeconds = 0,
  onTick,
  onReset,
}) => {
  const [seconds, setSeconds] = useState(initialSeconds);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSeconds((s) => {
          const next = s + 1;
          if (onTick) {
            onTick(next);
          }
          return next;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, onTick]);

  // Only sync seconds with initialSeconds on mount or when initialSeconds changes (reset)
  useEffect(() => {
    setSeconds(initialSeconds);
    if (onReset) {
      onReset();
    }
  }, [initialSeconds, onReset]);

  // Format as mm:ss
  const format = (s: number) => {
    const m = Math.floor(s / 60)
      .toString()
      .padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
  };

  return <span>{format(seconds)}</span>;
};
