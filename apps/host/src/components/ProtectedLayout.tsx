import { PropsWithChildren, useState } from "react";
import { Outlet, useLocation, useMatch } from "react-router-dom";

import MainSidebar from "./../components/MainSidebar";
import Sidebar from "./Sidebar";
import NavBar from "./NavBar";

import NewCall from "./call/NewCall";
import CallModals from "./call/CallModals";
import FloatingChats from "@/partials/messages/floatingChats/FloatingChats";
import { useSelector } from "react-redux";
import { RootState } from "@/store/Store";

export const ProtectedLayout = ({ children }: PropsWithChildren) => {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user } = useSelector((state: RootState) => state.auth)
  const isMeeting = useMatch("/teamApp/meeting/:name");
  const isThankYou = useMatch("/teamApp/thank-you");
  const isBooking = useMatch("/teamApp/booking/:id");
  const routesWithoutLayout = !!isBooking || !!isThankYou || !!isMeeting

  const hideSidebar =
    location.pathname == "/solaris" ||
    location.pathname == "/email" ||
    location.pathname.startsWith("/email") ||
    location.pathname == "/calendar" ||
    location.pathname == "/messenger" ||
    location.pathname.includes("/meeting/") ||
    routesWithoutLayout ||
    (location.pathname == "/communication" && !user?.workspaceData?.twilio?.accountSid)

  const showFloatingChats = location.pathname !== "/signin" &&
    location.pathname !== "/forget-password" &&
    !location.pathname.includes("/reset-password") &&
    !location.pathname.includes("/messenger")

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-900">
      <main className="flex-1 flex h-[100dvh] overflow-hidden dark:bg-gray-900">
        {hideSidebar ? null : (
          <Sidebar
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
          >
            {user?.phone?.number && <NewCall />}
          </Sidebar>
        )}
        <div
          className={`relative flex flex-col flex-1 overflow-y-auto overflow-x-hidden border-t-0 bg-mainBg dark:bg-transparent ${(hideSidebar && !routesWithoutLayout) && "ml-20"}`}>
          {!routesWithoutLayout && <NavBar
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
            hideSidebar={hideSidebar}
          />}
          <Outlet /></div>
      </main>

      <CallModals />
      {showFloatingChats && <FloatingChats />}
      {!routesWithoutLayout && <MainSidebar />}
    </div>
  );
};
