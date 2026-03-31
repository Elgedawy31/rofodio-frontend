import type { NavigateOptions } from "react-router-dom";
import { HeroUIProvider } from "@heroui/react";
import { Provider as StoreProvider } from "react-redux";
import { store } from "./store/Store";

declare module "@react-types/shared" {
  interface RouterConfig {
    routerOptions: NavigateOptions;
  }
}

export function Provider({ children }: { children: React.ReactNode }) {

  return (
    <StoreProvider store={store}>
      <HeroUIProvider>
        {children}
      </HeroUIProvider>
    </StoreProvider>
  );
}
