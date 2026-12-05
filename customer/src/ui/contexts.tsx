import { createContext } from 'react';

export const Motion = createContext({
  enabled: false,
  systemReduced: true,
  paused: false,
  toggle: () => {},
});

export const ActiveRoute = createContext('');
