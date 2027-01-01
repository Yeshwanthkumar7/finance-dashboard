import { useEffect, useRef, useState } from 'react';
import { useReducedMotionPreference } from './useReducedMotion';

export function useCountUp(targetValue, duration = 320) {
  const prefersReduced = useReducedMotionPreference();
  const [displayValue, setDisplayValue] = useState(targetValue);
  const previousRef = useRef(targetValue);

  useEffect(() => {
    if (prefersReduced || duration <= 0) {
      previousRef.current = targetValue;
      setDisplayValue(targetValue);
      return undefined;
    }

    const startValue = previousRef.current;
    const delta = targetValue - startValue;
    if (Math.abs(delta) < 0.01) {
      previousRef.current = targetValue;
      setDisplayValue(targetValue);
      return undefined;
    }

    let frameId = null;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = startValue + delta * eased;
      setDisplayValue(next);

      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        previousRef.current = targetValue;
        setDisplayValue(targetValue);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => {
      if (frameId !== null) cancelAnimationFrame(frameId);
      previousRef.current = targetValue;
    };
  }, [targetValue, duration, prefersReduced]);

  return displayValue;
}
