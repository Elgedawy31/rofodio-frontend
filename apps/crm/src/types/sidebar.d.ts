// remote-app/src/@types/sidebar.d.ts
declare module "host/sidebar-context" {
  import type { ReactNode } from "react";

  export interface SidebarContextType {
    sidebarOpen: boolean;
    setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  }

  export const SidebarProvider: ({
    children,
  }: {
    children: ReactNode;
  }) => JSX.Element;
  export const useSidebarProvider: () => SidebarContextType;
}
