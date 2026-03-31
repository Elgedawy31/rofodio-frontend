import React, { useState, useCallback, useEffect, ReactNode } from "react";
import {
  Responsive,
  WidthProvider,
  Layout,
  Layouts,
} from "@rofodio/types/reactGridLayout";
import "react-grid-layout/css/styles.css";
import "./../../css/react-resizable.css";
// import "react-resizable/css/styles.css";
import { useNavigate } from "react-router-dom";
import { RefreshCcw, Lock, Unlock } from "lucide-react";
import { useSelector } from "react-redux";
import debounce from "lodash.debounce";
import { useDispatch } from "react-redux";
import { editUser } from "@rofodio/store/auth-slice";
import { AppDispatch, RootState } from "../../store/Store";
import { LayoutItem } from "@rofodio/types/dashboard";
import showToast from "@rofodio/utils/show-toast";
import { User } from "node_modules/@rofodio/store/StoreTypes";

const ResponsiveGridLayout = WidthProvider(Responsive);

interface DashboardLayoutProps {
  children: ReactNode;
}

interface ChildProps {
  id?: string;
  [key: string]: any;
}

const adminLayouts: Layouts = {
  lg: [
    { i: "totalProjects", x: 0, y: 0, w: 4, h: 3.25 },
    { i: "totalMembers", x: 4, y: 0, w: 4, h: 3.25 },
    { i: "commercial", x: 4, y: 7.25, w: 4, h: 4 },  //projects
    { i: "residential", x: 0, y: 2, w: 6, h: 4 }, //projects
    { i: "industrial", x: 6, y: 2, w: 6, h: 4 }, //projects
    { i: "institutional", x: 0, y: 6, w: 4, h: 4 }, //projects
    { i: "infrastructure", x: 8, y: 6, w: 4, h: 4 }, //projects
    { i: "completed", x: 0, y: 10, w: 3, h: 4.1 },   //tasks
    { i: "onHold", x: 3, y: 10, w: 3, h: 4.1 },   //tasks
    { i: "inProgress", x: 6, y: 10, w: 3, h: 4.1 },  //tasks
    { i: "cancelled", x: 9, y: 10, w: 3, h: 4.1 },   //tasks
    { i: "pending", x: 0, y: 11, w: 3, h: 4.1 },   //tasks
    { i: "calendar", x: 0, y: 14, w: 8, h: 8.2 },
    { i: "todo", x: 8, y: 0, w: 4, h: 3.25 },
    { i: "notifications", x: 8, y: 17, w: 4, h: 8.2 },
  ],
  md: [
    { i: "totalProjects", x: 0, y: 0, w: 4, h: 3.25 },
    { i: "totalMembers", x: 4, y: 0, w: 4, h: 3.25 },
    { i: "commercial", x: 4, y: 7.25, w: 4, h: 4 }, //projects
    { i: "residential", x: 0, y: 2, w: 6, h: 4 }, //projects
    { i: "industrial", x: 6, y: 2, w: 6, h: 4 }, //projects
    { i: "institutional", x: 0, y: 6, w: 4, h: 4 }, //projects
    { i: "infrastructure", x: 8, y: 7.25, w: 4, h: 4 }, //projects
    { i: "completed", x: 0, y: 10, w: 3, h: 4.1 }, //tasks
    { i: "onHold", x: 3, y: 10, w: 3, h: 4.1 }, //tasks
    { i: "inProgress", x: 6, y: 10, w: 3, h: 4.1 }, //tasks
    { i: "cancelled", x: 9, y: 10, w: 3, h: 4.1 }, //tasks
    { i: "pending", x: 0, y: 11, w: 3, h: 4.1 }, //tasks
    { i: "calendar", x: 0, y: 14, w: 8, h: 8.2 },
    { i: "todo", x: 8, y: 0, w: 4, h: 3.25 },
    { i: "notifications", x: 8, y: 17, w: 4, h: 8.2 },
  ],
  sm: [
    { i: "totalProjects", x: 0, y: 0, w: 12, h: 3.25 },
    { i: "totalMembers", x: 0, y: 2, w: 12, h: 3.25 },
    { i: "commercial", x: 0, y: 19, w: 12, h: 3.3 }, //projects
    { i: "residential", x: 0, y: 6, w: 12, h: 4 }, //projects
    { i: "industrial", x: 0, y: 10, w: 12, h: 4 }, //projects
    { i: "institutional", x: 0, y: 14, w: 12, h: 4 }, //projects
    { i: "infrastructure", x: 0, y: 18, w: 12, h: 4 }, //projects
    { i: "completed", x: 0, y: 22, w: 12, h: 4.1 }, //tasks
    { i: "onHold", x: 0, y: 26, w: 12, h: 4.1 }, //tasks
    { i: "inProgress", x: 0, y: 30, w: 12, h: 4.1 }, //tasks
    { i: "cancelled", x: 0, y: 34, w: 12, h: 4.1 }, //tasks
    { i: "pending", x: 0, y: 35, w: 12, h: 4.1 }, //tasks
    { i: "calendar", x: 0, y: 38, w: 12, h: 8.2 },
    { i: "todo", x: 0, y: 3, w: 12, h: 3.25 },
    { i: "notifications", x: 0, y: 47, w: 12, h: 8.2 },
  ],
};

// user doesnt have access to commercial, residential, industrial, institutional, infrastructure  projects like admin
const userLayouts: Layouts = {
  lg: [
    { i: "inProgress", x: 0, y: 0, w: 6, h: 3.1 },
    { i: "onHold", x: 6, y: 0, w: 6, h: 3.1 },
    { i: "cancelled", x: 0, y: 4, w: 6, h: 3.1 },
    { i: "pending", x: 0, y: 4, w: 6, h: 3.1 },
    { i: "completed", x: 6, y: 4, w: 6, h: 3.1 },
    { i: "projects", x: 6, y: 8, w: 6, h: 3.5 },
    { i: "calendar", x: 0, y: 8, w: 6, h: 8 },
    { i: "todo", x: 0, y: 14, w: 6, h: 4 },
    { i: "notifications", x: 6, y: 14, w: 6, h: 8.5 },
  ],
  md: [
    { i: "inProgress", x: 0, y: 0, w: 6, h: 3.2 },
    { i: "onHold", x: 6, y: 0, w: 6, h: 3.2 },
    { i: "cancelled", x: 0, y: 4, w: 6, h: 3.2 },
    { i: "pending", x: 0, y: 4, w: 6, h: 3.2 },
    { i: "completed", x: 6, y: 4, w: 6, h: 3.2 },
    { i: "projects", x: 6, y: 8, w: 6, h: 3.5 },
    { i: "calendar", x: 0, y: 8, w: 6, h: 8 },
    { i: "todo", x: 0, y: 14, w: 6, h: 4 },
    { i: "notifications", x: 6, y: 14, w: 6, h: 8.5 },
  ],
  sm: [
    { i: "inProgress", x: 0, y: 0, w: 12, h: 3.1 },
    { i: "onHold", x: 0, y: 4, w: 12, h: 3.1 },
    { i: "cancelled", x: 0, y: 8, w: 12, h: 3.1 },
    { i: "pending", x: 0, y: 8, w: 12, h: 3.1 },
    { i: "completed", x: 0, y: 12, w: 12, h: 3.1 },
    { i: "projects", x: 0, y: 16, w: 12, h: 3.5 },
    { i: "calendar", x: 0, y: 22, w: 12, h: 8 },
    { i: "todo", x: 0, y: 28, w: 12, h: 4 },
    { i: "notifications", x: 0, y: 32, w: 12, h: 8.5 },
  ],
};

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const { user: newuser } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch<AppDispatch>();
  const [user, setUser] = useState<User>(JSON.parse(localStorage.getItem("user") || "{}"));
  const [userChanged, setUserChanged] = useState<boolean>(false);
  const [isLocked, setIsLocked] = useState<boolean>(false);

  const [layouts, setLayouts] = useState<Layouts>(() => {
    // First try to get from localStorage for immediate rendering
    const savedLayouts = localStorage.getItem("dashboardLayouts");
    if (savedLayouts) {
      return JSON.parse(savedLayouts);
    }
    // If not in localStorage, use from user config
    if (user?.config?.layouts) {
      return user.config.layouts;
    }
    // Fallback to default layouts based on role
    // Use adminLayouts only if user is admin, otherwise use userLayouts
    const isAdmin = user?.isWorkspaceAdmin === true;
    return isAdmin ? adminLayouts : userLayouts;
  });

  const debouncedSaveLayout = useCallback(
    debounce(async (newLayouts: Layouts) => {
      if (!user) return; // Don't save if no user

      try {
        const updatedUser = {
          id: user.id,
          config: {
            ...user.config,
            layouts: newLayouts,
          },
        };
        await dispatch(editUser(updatedUser));
        setUserChanged(false);
      } catch (error) {
        showToast("Error saving layout", "error");
      }
    }, 2000), // Save to API after 2 seconds of no changes
    [user, dispatch]
  );

  const onLayoutChange = (layout: Layout[], layouts: Layouts): void => {
    if (!userChanged) return;
    // Save to localStorage immediately for smooth UX
    setLayouts(layouts);
    localStorage.setItem("dashboardLayouts", JSON.stringify(layouts));
    // Debounced save to API
    debouncedSaveLayout(layouts);
  };

  const resetLayout = (): void => {
    if (isLocked) return;
    // Handle case when user is null or administrator is undefined
    const isAdmin = user?.isWorkspaceAdmin === true;
    const defaultLayouts = isAdmin ? adminLayouts : userLayouts;
    setLayouts(defaultLayouts);
    localStorage.setItem("dashboardLayouts", JSON.stringify(defaultLayouts));
    debouncedSaveLayout(defaultLayouts);
  };

  // Only sync from user config on initial mount
  useEffect(() => {
    if (!localStorage.getItem("dashboardLayouts") && user?.config?.layouts) {
      setLayouts(user.config.layouts);
      localStorage.setItem(
        "dashboardLayouts",
        JSON.stringify(user.config.layouts)
      );
    }
  }, []); // Empty dependency array - only run once on mount

  // Force a window resize event after component mounts to ensure proper width calculation
  useEffect(() => {
    // Small delay to ensure the component is fully rendered
    const timer = setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  const navigate = useNavigate();

  // Convert children to array and map them to layout items
  const childrenArray = React.Children.toArray(children);
  const layoutItems: LayoutItem = {};
  childrenArray.forEach((child) => {
    if (React.isValidElement(child)) {
      const childElement = child as React.ReactElement<ChildProps>;
      if (childElement.props.id) {
        layoutItems[childElement.props.id] = childElement;
      }
    }
  });

  useEffect(() => {
    if (newuser?._id) {
      setUser(newuser)
    }
  }, [newuser])

  return (
    <div className="p-2 lg:p-4">
      <div className="flex gap-2 justify-end">
        <button
          className="bg-primary-500 hover:bg-primary-600 text-white gap-2 font-bold py-2 px-4 text-xs rounded-full shadow-md flex items-center"
          onClick={() => setIsLocked(!isLocked)}
        >
          {isLocked ? <Lock size={16} /> : <Unlock size={16} />}
          {isLocked ? "Unlock Layout" : "Lock Layout"}
        </button>
        <button
          className="bg-primary-500 hover:bg-primary-600 text-white gap-2 font-bold py-2 px-4 text-xs rounded-full shadow-md flex items-center"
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
            key="totalProjects"
            onDoubleClick={() => navigate("/productivity/projects")}
            className="z-10 bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 overflow-auto custom-scrollbar"
          >
            {layoutItems.totalProjects}
          </div>
          <div
            key="totalMembers"
            onDoubleClick={() => navigate("/teamApp/users")}
            className="z-10 bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 overflow-auto custom-scrollbar"
          >
            {layoutItems.totalMembers}
          </div>
          <div
            key="commercial"
            onDoubleClick={() => navigate("/productivity/projects")}
            className="z-10 bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 overflow-auto custom-scrollbar"
          >
            {layoutItems.commercial}
          </div>
          <div
            key="residential"
            className="z-10 bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 overflow-auto custom-scrollbar "
          >
            {layoutItems.residential}
          </div>
          <div
            key="industrial"
            className="z-10 bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 overflow-auto custom-scrollbar "
          >
            {layoutItems.industrial}
          </div>
          <div
            key="institutional"
            className="z-10 bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 overflow-auto custom-scrollbar "
          >
            {layoutItems.institutional}
          </div>
          <div
            key="infrastructure"
            className="z-10 bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 overflow-auto custom-scrollbar "
          >
            {layoutItems.infrastructure}
          </div>
          <div
            key="completed"
            className="z-10 bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 overflow-auto custom-scrollbar "
          >
            {layoutItems.completed}
          </div>
          <div
            key="onHold"
            className="z-10 bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 overflow-auto custom-scrollbar "
          >
            {layoutItems.onHold}
          </div>
          <div
            key="inProgress"
            className="z-10 bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 overflow-auto custom-scrollbar "
          >
            {layoutItems.inProgress}
          </div>
          <div
            key="cancelled"
            className="z-10 bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 overflow-auto custom-scrollbar "
          >
            {layoutItems.cancelled}
          </div>
          <div
            key="calendar"
            onDoubleClick={() => navigate("/teamApp/calendar")}
            className="z-10 bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 overflow-auto custom-scrollbar"
          >
            {layoutItems.calendar}
          </div>
          <div
            key="todo"
            className="z-10 bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 overflow-auto custom-scrollbar "
          >
            {layoutItems.todo}
          </div>
          <div
            key="notifications"
            className="z-10 bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 overflow-auto custom-scrollbar "
          >
            {layoutItems.notifications}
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
            key="inProgress"
            className="z-10 bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 overflow-auto custom-scrollbar "
          >
            {layoutItems.inProgress}
          </div>
          <div
            key="onHold"
            className="z-10 bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 overflow-auto custom-scrollbar "
          >
            {layoutItems.onHold}
          </div>
          <div
            key="cancelled"
            className="z-10 bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 overflow-auto custom-scrollbar "
          >
            {layoutItems.cancelled}
          </div>
          <div
            key="completed"
            className="z-10 bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 overflow-auto custom-scrollbar "
          >
            {layoutItems.completed}
          </div>
          <div
            key="projects"
            className="z-10 bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 overflow-auto custom-scrollbar "
          >
            {layoutItems.projects}
          </div>
          <div
            key="calendar"
            onDoubleClick={() => navigate("/teamApp/calendar")}
            className="z-10 bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 overflow-auto custom-scrollbar"
          >
            {layoutItems.calendar}
          </div>
          <div
            key="todo"
            className="z-10 bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 overflow-auto custom-scrollbar "
          >
            {layoutItems.todo}
          </div>
          <div
            key="notifications"
            className="z-10 bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 overflow-auto custom-scrollbar "
          >
            {layoutItems.notifications}
          </div>
        </ResponsiveGridLayout>
      )}
    </div>
  );
};

export default DashboardLayout;
