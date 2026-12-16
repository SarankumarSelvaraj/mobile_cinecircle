/*************************************************
 * CineCircle
 * useDebounce.ts
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import {useState, useEffect} from 'react';

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}
