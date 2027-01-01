'use client';

import { useEffect, useState } from 'react';

export function useStoredState<T>(key: string, initial: T) {
  const [value, setValue] = useState(initial);
  const [loaded, setLoaded] = useState(false);

  // localStorage no existe en el servidor: leerlo en el primer render haría que
  // el HTML del servidor y el del navegador no coincidan.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(key);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setValue(JSON.parse(saved));
    } catch {
      localStorage.removeItem(key);
    }
    setLoaded(true);
  }, [key]);

  useEffect(() => {
    if (loaded) localStorage.setItem(key, JSON.stringify(value));
  }, [key, loaded, value]);

  return [value, setValue, loaded] as const;
}
