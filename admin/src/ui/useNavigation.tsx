import { useEffect, useRef, useState } from 'react';
import { BackHandler } from 'react-native';

export function useNavigation(initial: string) {
  const [route, setRoute] = useState(initial);
  const history = useRef<string[]>([]);
  const go = (next: string) => {
    if (next !== route) {
      history.current.push(route);
      setRoute(next);
    }
  };
  const back = () => {
    const previous = history.current.pop();
    if (previous) setRoute(previous);
  };
  useEffect(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!history.current.length) return false;
      const previous = history.current.pop();
      if (previous) setRoute(previous);
      return true;
    });
    return () => listener.remove();
  }, []);
  return { route, go, back, canBack: history.current.length > 0 };
}
