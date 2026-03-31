import React, { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";

function Layout() {
  const location = useLocation();
  const contentRef = useRef<HTMLDivElement>(null);

  // Scroll to top on route change
  useEffect(() => {
    if (contentRef.current) {

      contentRef.current.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
  }, [location.pathname]); // Triggered when URL path changes

  return (
    // <div className="flex h-[100dvh] overflow-hidden dark:bg-gray-900">
    //   {/* Scrollable content area */}

    // </div>
    <div
      ref={contentRef}
    >
      <Outlet />
    </div>
  );
}

export default Layout;