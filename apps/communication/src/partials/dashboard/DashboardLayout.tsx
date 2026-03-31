import React, { useState, useCallback, useEffect, ReactNode } from "react";
import {
  Responsive,
  WidthProvider,
  Layout,
  Layouts,
} from "@rofodio/types/reactGridLayout";
import "react-grid-layout/css/styles.css";
import { useNavigate } from "react-router-dom";
import { RefreshCcw, Lock, Unlock } from "lucide-react";
import { useSelector } from "react-redux";
import debounce from "lodash.debounce";
import { useDispatch } from "react-redux";
import { editUser } from "@rofodio/store/auth-slice";
import { AppDispatch, RootState } from "../../store/store";
import { LayoutItem } from "@rofodio/types/dashboard";
import showToast from "@rofodio/utils/show-toast";

const ResponsiveGridLayout = WidthProvider(Responsive);

interface DashboardLayoutProps {
  children: ReactNode;
}

interface ChildProps {
  section?: string;
  [key: string]: any;
}

const adminLayouts: Layouts = {
  lg: [
    { i: "employees", x: 0, y: 0, w: 8, h: 4.5 },
    { i: "calls", x: 8, y: 4, w: 4, h: 17.5 },
    { i: "statistics", x: 0, y: 0, w: 8, h: 6 },
    { i: "statisticsChart", x: 0, y: 10, w: 8, h: 7 },
  ],
  md: [
    { i: "employees", x: 0, y: 0, w: 12, h: 4.5 },
    { i: "statistics", x: 0, y: 4.5, w: 8, h: 6 },
    { i: "statisticsChart", x: 0, y: 8.5, w: 8, h: 7 },
    { i: "calls", x: 8, y: 4.5, w: 4, h: 13 },
  ],
  sm: [
    { i: "employees", x: 0, y: 0, w: 12, h: 4.5 },
    { i: "statistics", x: 0, y: 4.5, w: 12, h: 6 },
    { i: "statisticsChart", x: 0, y: 8.5, w: 12, h: 7 },
    { i: "calls", x: 0, y: 15.5, w: 12, h: 10 },
  ],
};

const userLayouts: Layouts = {
  lg: [
    { i: "statistics", x: 6, y: 8, w: 12, h: 7.5 },
    { i: "contacts", x: 0, y: 8, w: 20, h: 5 },
  ],
  md: [
    { i: "statistics", x: 6, y: 8, w: 12, h: 7.5 },
    { i: "contacts", x: 0, y: 8, w: 20, h: 5 },
  ],
  sm: [
    { i: "statistics", x: 0, y: 16, w: 12, h: 7.5 },
    { i: "contacts", x: 0, y: 22, w: 20, h: 5 },
  ],
};


const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch<AppDispatch>();
  const [userChanged, setUserChanged] = useState<boolean>(false);
  const [isLocked, setIsLocked] = useState<boolean>(false);

  const [layouts, setLayouts] = useState<Layouts>(() => {
    // First try to get from localStorage for immediate rendering
    const savedLayouts = localStorage.getItem("dashboardLayouts-coms");
    if (savedLayouts) {
      return JSON.parse(savedLayouts);
    }
    // If not in localStorage, use from user config
    if (user?.config?.layouts) {
      return user.config.layouts;
    }
    // Fallback to default layouts based on role
    return user?.isWorkspaceAdmin ? adminLayouts : userLayouts;
  });

  // Debounce the API call to prevent too many requests
  const debouncedSaveLayout = useCallback(
    debounce(async (newLayouts: Layouts) => {
      if (!user) return; // Don't save if no user

      try {
        const updatedUser = {
          id: user.id || user._id,
          config: {
            ...user.config,
            layouts: newLayouts,
          },
        };
        await dispatch(editUser(updatedUser));
        setUserChanged(false);
      } catch (error) {
        showToast("Failed to save layout", "error");
      }
    }, 2000), // Save to API after 2 seconds of no changes
    [user, dispatch]
  );

  const onLayoutChange = (layout: Layout[], layouts: Layouts): void => {
    if (!userChanged) return;
    // Save to localStorage immediately for smooth UX
    setLayouts(layouts);
    localStorage.setItem("dashboardLayouts-coms", JSON.stringify(layouts));
    // Debounced save to API
    debouncedSaveLayout(layouts);
  };

  const resetLayout = (): void => {
    if (isLocked) return;
    const defaultLayouts = user?.isWorkspaceAdmin ? adminLayouts : userLayouts;
    setLayouts(defaultLayouts);
    localStorage.setItem("dashboardLayouts-coms", JSON.stringify(defaultLayouts));
    debouncedSaveLayout(defaultLayouts);
  };

  // Only sync from user config on initial mount
  useEffect(() => {
    if (!localStorage.getItem("dashboardLayouts-coms") && user?.config?.layouts) {
      setLayouts(user.config.layouts);
      localStorage.setItem(
        "dashboardLayouts-coms",
        JSON.stringify(user.config.layouts)
      );
    }
  }, []); // Empty dependency array - only run once on mount

  const navigate = useNavigate();

  // Convert children to array and map them to layout items
  const childrenArray = React.Children.toArray(children);
  const layoutItems: LayoutItem = {};
  childrenArray.forEach((child) => {
    if (React.isValidElement(child)) {
      const childElement = child as React.ReactElement<ChildProps>;
      if (childElement.props.section) {
        layoutItems[childElement.props.section] = childElement;
      }
    }
  });

  return (
    <div className="p-4">
      <div className="flex gap-2 justify-end w-full">
        <button
          className="bg-primary-500 hover:bg-primary-600 text-white gap-2 font-bold py-2 px-4 text-xs rounded-full shadow-lg flex items-center ml-auto"
          onClick={() => setIsLocked(!isLocked)}
        >
          {isLocked ? <Lock size={16} /> : <Unlock size={16} />}
          {isLocked ? "Unlock Layout" : "Lock Layout"}
        </button>
        <button
          className="bg-primary-500 hover:bg-primary-600 text-white gap-2 font-bold py-2 px-4 text-xs rounded-full shadow-lg flex items-center"
          onClick={() => {
            resetLayout();
          }}
        >
          <RefreshCcw size={16} />
          Reset Layout
        </button>
      </div>
      {user?.isWorkspaceAdmin ? (
        // Admin layout items
        <ResponsiveGridLayout
          className="layout"
          layouts={layouts}
          breakpoints={{ lg: 1200, md: 996, sm: 768 }}
          cols={{ lg: 12, md: 12, sm: 12 }}
          rowHeight={50}
          onLayoutChange={onLayoutChange}
          isDraggable={!isLocked}
          isResizable={!isLocked}
          margin={[16, 16]}
          onDrag={() => setUserChanged(true)}
          onResize={() => setUserChanged(true)}
        >
          <div
            key="employees"
            className="z-10 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 overflow-auto custom-scrollbar"
          >
            {layoutItems.employees}
          </div>
          <div
            key="statistics"
            className="z-10 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 overflow-auto custom-scrollbar"
          >
            {layoutItems.statistics}
          </div>
          <div
            key="statisticsChart"
            className="z-10 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 overflow-auto custom-scrollbar"
          >
            {layoutItems.statisticsChart}
          </div>
          <div
            key="calls"
            onClick={() => navigate("/communication/calls")}
            className="z-10 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 overflow-auto custom-scrollbar"
          >
            {layoutItems.calls}
          </div>
        </ResponsiveGridLayout>
      ) : (
        // Non-admin layout items
        <ResponsiveGridLayout
          className="layout"
          layouts={layouts}
          breakpoints={{ lg: 1200, md: 996, sm: 768 }}
          cols={{ lg: 12, md: 12, sm: 12 }}
          rowHeight={50}
          onLayoutChange={onLayoutChange}
          isDraggable={!isLocked}
          isResizable={!isLocked}
          margin={[16, 16]}
          onDrag={() => setUserChanged(true)}
          onResize={() => setUserChanged(true)}
        >
          <div
            key="contacts"
            className="z-10 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 overflow-auto custom-scrollbar "
          >
            {layoutItems.contacts}
          </div>
          <div
            key="statistics"
            className="z-10 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 overflow-auto custom-scrollbar "
          >
            {layoutItems.statistics}
          </div>
        </ResponsiveGridLayout>
      )}
    </div>
  );
};

export default DashboardLayout;
