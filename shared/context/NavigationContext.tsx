import React, { createContext, useContext } from 'react';
import { ViewType } from '../types';

interface NavigationContextValue {
  currentView: ViewType;
  navigate: (view: ViewType) => void;
  openCommandPalette: () => void;
}

const NavigationContext = createContext<NavigationContextValue>({
  currentView: 'landing',
  navigate: () => {},
  openCommandPalette: () => {},
});

export const NavigationProvider: React.FC<{
  currentView: ViewType;
  navigate: (view: ViewType) => void;
  openCommandPalette: () => void;
  children: React.ReactNode;
}> = ({ currentView, navigate, openCommandPalette, children }) => (
  <NavigationContext.Provider value={{ currentView, navigate, openCommandPalette }}>
    {children}
  </NavigationContext.Provider>
);

export const useNavigation = () => useContext(NavigationContext);
