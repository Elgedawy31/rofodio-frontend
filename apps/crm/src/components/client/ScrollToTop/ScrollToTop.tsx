import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTop = () => {
  const { pathname } = useLocation();

  // Use useLayoutEffect to ensure scrolling happens before browser paint
  useLayoutEffect(() => {
    // First priority: Target the dashboard's main scrollable container
    const dashboardScrollContainer = document.querySelector(".overflow-y-auto");
    if (dashboardScrollContainer instanceof HTMLElement) {
      dashboardScrollContainer.scrollTop = 0;
    }

    // Second priority: Standard elements
    window.scrollTo(0, 0);
    document.body.scrollTop = 0;
    document.documentElement.scrollTop = 0;

    // Third priority: Other potential scrollable containers
    const otherScrollableElements = [
      document.querySelector("main"),
      document.querySelector(".main-content"),
      document.querySelector(".content-wrapper"),
      document.querySelector(".page-container"),
      document.querySelector("[role='main']"),
    ];

    otherScrollableElements.forEach((element) => {
      if (element && element instanceof HTMLElement) {
        element.scrollTop = 0;
      }
    });

    // Add a delayed scroll to catch any lazy-loaded content
    const timeoutId = setTimeout(() => {
      if (dashboardScrollContainer instanceof HTMLElement) {
        dashboardScrollContainer.scrollTop = 0;
      }
    }, 50);

    return () => clearTimeout(timeoutId);
  }, [pathname]);

  return null;
};

export default ScrollToTop;
