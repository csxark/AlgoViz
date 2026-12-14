import React, { createContext, useContext } from 'react';
import { ViewType } from '../types';

export interface NavigateOptions {
  id?: string;
}

interface NavigationContextValue {
  currentView: ViewType;
  routeParamId: string | null;
  navigate: (view: ViewType, options?: NavigateOptions) => void;
  openCommandPalette: () => void;
}

const NavigationContext = createContext<NavigationContextValue>({
  currentView: 'landing',
  routeParamId: null,
  navigate: () => {},
  openCommandPalette: () => {},
});

export const NavigationProvider: React.FC<{
  currentView: ViewType;
  routeParamId: string | null;
  navigate: (view: ViewType, options?: NavigateOptions) => void;
  openCommandPalette: () => void;
  children: React.ReactNode;
}> = ({ currentView, routeParamId, navigate, openCommandPalette, children }) => (
  <NavigationContext.Provider value={{ currentView, routeParamId, navigate, openCommandPalette }}>
    {children}
  </NavigationContext.Provider>
);

export const useNavigation = () => useContext(NavigationContext);
