import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import Cookies from "js-cookie";
import SidebarLinks from "./SidebarLinks";
import { useMediaQuery } from "@rofodio/hooks/use-media-query";
import showToast from "@rofodio/utils/show-toast";
import { uploadFiles } from "@rofodio/utils/utils";

interface SidebarProps {
  children: React.ReactNode;
  sidebarOpen: boolean;
  setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  variant?: string;
}

function Sidebar({
  children,
  sidebarOpen,
  setSidebarOpen,
  variant
}: SidebarProps) {

  const location = useLocation();
  const trigger = useRef<HTMLInputElement>(null);
  const sidebar = useRef<HTMLInputElement>(null);

  const storedSidebarExpanded = localStorage.getItem("sidebar-expanded");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [isLogoLoading, setIsLogoLoading] = useState(true);
  const [sidebarExpanded, setSidebarExpanded] = useState(
    storedSidebarExpanded === null ? false : storedSidebarExpanded === "true"
  );
  const [isUploading, setIsUploading] = useState(false);

  const { user } = useSelector((state: any) => state.auth);

  const isLgScreen = useMediaQuery(
    "(min-width: 1024px)"
  );
  useEffect(() => {
    if (isLgScreen) {
      setSidebarExpanded(true)
    } else {
      setSidebarExpanded(false)
    }
  }, [isLgScreen])

  // close on click outside
  useEffect(() => {
    const clickHandler = ({ target }: { target: any }) => {
      if (!sidebar.current || !trigger.current) return;
      if (
        !sidebarOpen ||
        sidebar.current.contains(target) ||
        trigger.current.contains(target)
      )
        return;
      setSidebarOpen(false);
    };
    document.addEventListener("click", clickHandler);
    return () => document.removeEventListener("click", clickHandler);
  });

  // close if the esc key is pressed
  useEffect(() => {
    const keyHandler = ({ keyCode }: { keyCode: number }) => {
      if (!sidebarOpen || keyCode !== 27) return;
      setSidebarOpen(false);
    };
    document.addEventListener("keydown", keyHandler);
    return () => document.removeEventListener("keydown", keyHandler);
  });

  useEffect(() => {
    localStorage.setItem("sidebar-expanded", `${sidebarExpanded}`);
    if (sidebarExpanded) {
      document.querySelector("body")?.classList.add("sidebar-expanded");
    } else {
      document.querySelector("body")?.classList.remove("sidebar-expanded");
    }
  }, [sidebarExpanded]);

  const fetchAndCompareLogo = async () => {
    let storedLogoValue = null;
    try {
      const storedLogo = localStorage.getItem("logoUrl");
      if (storedLogo) {
        storedLogoValue = JSON.parse(storedLogo);
      }

      // Always fetch the latest logo
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/site/logo`,
        {
          headers: {
            Authorization: `Bearer ${Cookies.get("token")}`,
          },
        }
      );
      const newLogo = response.data.logo;

      // Only update if different from stored logo
      if (!storedLogoValue || storedLogoValue !== newLogo) {
        localStorage.setItem("logoUrl", JSON.stringify(newLogo));
        setLogoUrl(newLogo);
      } else if (storedLogoValue) {
        setLogoUrl(storedLogoValue);
      }
    } catch (error) {
      showToast("Failed to fetch logo", "error");
      // Fallback to stored logo if available
      if (storedLogoValue) {
        setLogoUrl(storedLogoValue);
      }
    } finally {
      setIsLogoLoading(false);
    }
  };

  useEffect(() => {
    fetchAndCompareLogo();
  }, []);
  // console.log({sidebarOpen,sidebarExpanded,isTheSame: sidebar.current})
  const navigate = useNavigate();

  useEffect(() => {
    if (location.pathname === "/teamApp") {
      navigate("/teamApp/dashboard");
    }
  }, [location.pathname, navigate]);

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      setIsLogoLoading(true);
      try {
        // Use the same uploadFiles function that AdminAddTask uses
        const uploadedFiles = await uploadFiles([file]); // Pass as array since uploadFiles expects array

        // Check if we got a successful response with files
        if (Array.isArray(uploadedFiles) && uploadedFiles.length > 0) {
          // Send filename to logo endpoint
          await axios.patch(
            `${import.meta.env.VITE_API_BASE_URL}/site/logo`,
            { logo: uploadedFiles[0].name, workspace: user?.workspace }, // Use first file's name
            {
              headers: {
                Authorization: `Bearer ${Cookies.get("token")}`,
              },
            }
          );

          // Fetch updated logo URL
          const logoResponse = await axios.get(
            `${import.meta.env.VITE_API_BASE_URL}/site/logo`,
            {
              headers: {
                Authorization: `Bearer ${Cookies.get("token")}`,
              },
            }
          );
          localStorage.setItem(
            "logoUrl",
            JSON.stringify(logoResponse.data.logo)
          );

          setLogoUrl(logoResponse.data.logo);
          showToast("Logo updated successfully", "success");
        }
      } catch (error) {
        showToast("Failed to update logo", "error");
      } finally {
        setIsUploading(false);
        setIsLogoLoading(false);
      }
    }
  };
  const [sidebarParentStyle, setSidebarParentStyle] = useState({
    width: isLgScreen ? '335px' : '80px',
    height: '100%',
    marginLeft: isLgScreen ? '0' : '20px'
  });
  const [sidebarStyle, setSidebarStyle] = useState({
    width: isLgScreen ? '255px' : '250px',
  });

  useEffect(() => {
    if (isLgScreen) {
      // For screens 1024px and above
      if (!sidebarExpanded) {
        setSidebarParentStyle(prev => ({
          ...prev,
          width: '148px',
          marginLeft: '0'
        }))
        setSidebarStyle(prev => ({
          ...prev,
          width: '68px',
        }))
      } else {
        setSidebarParentStyle(prev => ({
          ...prev,
          width: '335px',
          marginLeft: '0'
        }))
        setSidebarStyle(prev => ({
          ...prev,
          width: '255px',
        }))
      }
    } else {
      // For screens below 1024px
      setSidebarParentStyle(prev => ({
        ...prev,
        width: '80px',
        marginLeft: '20px'
      }))
      setSidebarStyle(prev => ({
        ...prev,
        width: '250px',
      }))
    }
    // console.log({ sidebarExpanded, isLgScreen, sidebarStyle: sidebarStyle.width, sidebarParentStyle: sidebarParentStyle.width })
  }, [sidebarExpanded, isLgScreen])


  return (
    <div style={sidebarParentStyle} className="h-full">
      {/* Sidebar backdrop (mobile only) */}
      <div
        className={`fixed inset-0 bg-gray-900 bg-opacity-30 z-40 lg:hidden lg:z-auto transition-opacity duration-200 ${sidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        aria-hidden="true"
        onClick={() => setSidebarOpen(false)}
      ></div>

      {/* Sidebar */}
      <div
        id="sidebar"
        ref={sidebar}
        style={sidebarStyle}
        className={`flex ml-20 !lg:ml-0 lg:!flex flex-col border-r border-gray-200 dark:border-gray-700 absolute z-40 left-0 top-0 lg:static lg:left-auto lg:top-auto lg:translate-x-0 h-[100dvh] overflow-y-scroll lg:overflow-y-auto no-scrollbar w-72 lg:w-20 lg:sidebar-expanded:!w-64 2xl:!w-64 shrink-0 bg-white dark:bg-gray-800 p-4 transition-all duration-200 ease-in-out ${sidebarOpen ? "translate-x-0" : "-translate-x-72"
          } ${variant === "v2"
            ? "border-r border-gray-200 dark:border-gray-700/60"
            : "shadow-sm"
          }`}
      >

        {/* Sidebar header */}
        <div
          className={`flex flex-col items-center gap-1 lg:mx-auto`}
        >
          {isLogoLoading ? (
            <div className="w-14 h-14 rounded-full bg-gray-200 animate-pulse" />
          ) : (
            <img
              src={logoUrl ? logoUrl : "/defaultLogo.svg"}
              alt="Logo"
              className="w-14 h-14 object-contain shadow-md rounded-full fill-primary-500 cursor-pointer"
              onClick={() =>
                user?.isWorkspaceAdmin && !isUploading
                  ? document.getElementById("logoInput")?.click()
                  : ""
              }
            />
          )}

          {/* Hidden file input */}
          {user?.isWorkspaceAdmin && (
            <input
              type="file"
              id="logoInput"
              className="hidden"
              accept="image/*"
              onChange={handleLogoChange}
            />
          )}
        </div>

        {/* passed children to the sidebar */}

        <div className="flex flex-col items-center mt-2" style={!sidebarExpanded && isLgScreen ? { width: "40px", height: "55px", borderRadius: "50%", overflow: "hidden" } : undefined}>
          {children}
        </div>

        <div className="space-y-8 h-full">

          <SidebarLinks isWorkspaceAdmin={user?.isWorkspaceAdmin || false} setSidebarOpen={setSidebarOpen}
            sidebarExpanded={sidebarExpanded} setSidebarExpanded={setSidebarExpanded}
          />

        </div>

        {/* Expand / collapse button */}
        {/* <div className="pt-3 hidden lg:inline-flex 2xl:hidden justify-end mt-auto">
                    <div className="w-12 pl-4 pr-3 py-2">
                        <button
                            className="text-gray-400 hover:text-gray-500 dark:text-gray-500 dark:hover:text-gray-400"
                            onClick={() => setSidebarExpanded(() => !sidebarExpanded)}
                        >
                            <span className="sr-only">Expand / collapse sidebar</span>
                            <svg
                                className="shrink-0 fill-current text-gray-400 dark:text-gray-500 sidebar-expanded:rotate-180"
                                xmlns="http://www.w3.org/2000/svg"
                                width="16"
                                height="16"
                                viewBox="0 0 16 16"
                            >
                                <path d="M15 16a1 1 0 0 1-1-1V1a1 1 0 1 1 2 0v14a1 1 0 0 1-1 1ZM8.586 7H1a1 1 0 1 0 0 2h7.586l-2.793 2.793a1 1 0 1 0 1.414 1.414l4.5-4.5A.997.997 0 0 0 12 8.01M11.924 7.617a.997.997 0 0 0-.217-.324l-4.5-4.5a1 1 0 0 0-1.414 1.414L8.586 7M12 7.99a.996.996 0 0 0-.076-.373Z" />
                            </svg>
                        </button>
                    </div>
                </div> */}

        {/* <div className="pt-3 inline-flex lg:hidden justify-end mt-auto">
                    <div className="w-12 pl-4 pr-3 py-2">
                        <button
                            className="text-gray-400 hover:text-gray-500 dark:text-gray-500 dark:hover:text-gray-400"
                            onClick={() => setSidebarOpen(prev => !prev)}
                        >
                            <span className="sr-only">Expand / collapse sidebar</span>
                            <svg
                                className="shrink-0 fill-current text-gray-400 dark:text-gray-500 rotate-180"
                                xmlns="http://www.w3.org/2000/svg"
                                width="16"
                                height="16"
                                viewBox="0 0 16 16"
                            >
                                <path d="M15 16a1 1 0 0 1-1-1V1a1 1 0 1 1 2 0v14a1 1 0 0 1-1 1ZM8.586 7H1a1 1 0 1 0 0 2h7.586l-2.793 2.793a1 1 0 1 0 1.414 1.414l4.5-4.5A.997.997 0 0 0 12 8.01M11.924 7.617a.997.997 0 0 0-.217-.324l-4.5-4.5a1 1 0 0 0-1.414 1.414L8.586 7M12 7.99a.996.996 0 0 0-.076-.373Z" />
                            </svg>
                        </button>
                    </div>
                </div> */}
      </div>
    </div >
  );
}

export default Sidebar;
