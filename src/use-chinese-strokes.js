import { useEffect, useRef, useState } from 'react';
import { loadStrokeData } from './chinese-strokes.js';

export function useChineseStrokes(characters, enabled) {
  const cache = useRef({});
  const [strokes, setStrokes] = useState({});
  const [attempt, setAttempt] = useState(0);
  const key = characters.map(item => item.character).join('');
  useEffect(() => {
    if (!enabled || !key) return;
    const controller = new AbortController();
    const missing = Array.from(key).filter(character => cache.current[character] === undefined);
    async function load() {
      await Promise.all(missing.map(async character => {
        let result;
        try {
          result = await loadStrokeData(character, AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]));
        } catch {
          if (controller.signal.aborted) return;
          result = null;
        }
        if (controller.signal.aborted) return;
        cache.current = { ...cache.current, [character]: result };
        setStrokes(cache.current);
      }));
    }
    void load();
    return () => controller.abort();
  }, [key, enabled, attempt]);

  function retry() {
    cache.current = Object.fromEntries(Object.entries(cache.current).filter(([, value]) => value !== null));
    setStrokes(cache.current);
    setAttempt(value => value + 1);
  }
  return { strokes, retry,
    loading: enabled && characters.some(({ character }) => strokes[character] === undefined),
    unavailable: enabled ? characters.filter(({ character }) => strokes[character] === null).map(item => item.character) : [],
  };
}
