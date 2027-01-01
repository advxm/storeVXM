import { useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

export function usePageScroll({ section = '', ready = true } = {}) {
  const { hash, key } = useLocation();
  const navigation = useNavigationType();
  const target = hash.slice(1) || section;

  // A second click on the same link gets a new key even when its URL is unchanged.
  useLayoutEffect(() => {
    if (!ready) return;
    if (target) {
      document.getElementById(target)?.scrollIntoView({ block: 'start' });
    } else if (navigation !== 'POP') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [key, navigation, ready, target]);
}
