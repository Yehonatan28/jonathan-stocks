import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

/** Small things kept on the device only. Every screen that uses a key sees the same value. */
const cache = new Map<string, unknown>();
const listeners = new Map<string, Set<(v: unknown) => void>>();

export function useStored<V>(key: string, initial: V): [V, (next: V) => void] {
  const [value, setValue] = useState<V>(cache.has(key) ? (cache.get(key) as V) : initial);

  useEffect(() => {
    const set = setValue as (v: unknown) => void;
    if (!listeners.has(key)) listeners.set(key, new Set());
    listeners.get(key)!.add(set);
    if (cache.has(key)) set(cache.get(key));
    else {
      AsyncStorage.getItem(key).then((raw) => {
        if (raw == null || cache.has(key)) return;
        const v = JSON.parse(raw);
        cache.set(key, v);
        listeners.get(key)?.forEach((f) => f(v));
      }).catch(() => {});
    }
    return () => { listeners.get(key)?.delete(set); };
  }, [key]);

  const save = useCallback((next: V) => {
    cache.set(key, next);
    listeners.get(key)?.forEach((f) => f(next));
    AsyncStorage.setItem(key, JSON.stringify(next)).catch(() => {});
  }, [key]);

  return [value, save];
}
