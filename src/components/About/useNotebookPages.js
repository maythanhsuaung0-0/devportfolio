import { useCallback, useEffect, useRef, useState } from 'react';

const storageKey = 'may-aung:notebook-spread';

function remember(id) {
  try { sessionStorage.setItem(storageKey, id); } catch {}
}

export default function useNotebookPages(pages, active) {
  const [index, setIndex] = useState(-1);
  const [turn, setTurn] = useState(null);
  const pending = useRef(null);

  const complete = useCallback(() => {
    if (!pending.current) return;
    const { to } = pending.current;
    pending.current = null;
    setTurn(null);
    setIndex(to);
    remember(pages[to]?.id || 'cover');
  }, [pages]);

  function request(to) {
    if (!active || pending.current || (to !== -1 && !pages[to]) || index === to) return;
    if (matchMedia('(prefers-reduced-motion: reduce), (max-width: 700px)').matches) {
      setIndex(to);
      remember(pages[to]?.id || 'cover');
      return;
    }
    const next = { cover: index === -1 || to === -1, from: index, to, forward: to > index, skip: Math.abs(to - index) > 1 };
    pending.current = next;
    setTurn(next);
  }

  useEffect(() => {
    const work = pages.findIndex(page => page.chapter === 'work');

    function openLegacyWork() {
      if (location.hash !== '#journey' || work < 0) return false;
      pending.current = null;
      setTurn(null);
      setIndex(work);
      remember(pages[work].id);
      return true;
    }

    if (!openLegacyWork()) {
      try {
        const saved = sessionStorage.getItem(storageKey);
        const previous = pages.findIndex(page => page.id === saved || page.right?.id === saved);
        if (previous >= 0) setIndex(previous);
      } catch {}
    }
    window.addEventListener('hashchange', openLegacyWork);
    return () => window.removeEventListener('hashchange', openLegacyWork);
  }, [pages]);

  useEffect(() => {
    if (!active && pending.current) {
      pending.current = null;
      setTurn(null);
    }
  }, [active]);

  useEffect(() => {
    if (!turn) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce), (max-width: 700px)');
    // If a motion preference changes during a turn, commit the requested page.
    function onMotionChange(event) {
      if (!event.matches || pending.current !== turn) return;
      complete();
    }
    motion.addEventListener('change', onMotionChange);
    onMotionChange(motion);
    return () => motion.removeEventListener('change', onMotionChange);
  }, [complete, turn]);

  return { index, turn, request, complete };
}
