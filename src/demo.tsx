import { createContext, useContext, type Dispatch } from 'react';
import { initial, type Action, type Demo } from './ledger';

export const DemoContext = createContext<{ state: Demo; dispatch: Dispatch<Action> }>({
  state: initial,
  dispatch: () => {},
});
export const useDemo = () => useContext(DemoContext);
