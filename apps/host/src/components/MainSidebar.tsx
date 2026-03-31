import React, { useState, useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
    Users2,
    Building2,
    Calendar,
    MessageSquare,
    Antenna,
    FolderKanban,
    Mail,
    BotMessageSquare,
    Vault,
    ChevronUp,
    ChevronDown,
} from "lucide-react";
import { createPortal } from "react-dom";

// Define the interface for navigation links
interface NavLinkItem {
    icon: React.ReactNode;
    to: string;
    label: string;
    isProductivity?: boolean;
    subLinks?: NavLinkItem[];
}

// Tooltip component using a portal
const Tooltip: React.FC<{
    children: React.ReactNode;
    label: string;
    isVisible: boolean;
    top: number;
    left: number;
}> = ({ children, label, isVisible, top, left }) => (
    <>
        {children}
        {isVisible &&
            createPortal(
                <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                    className="fixed bg-gray-800 text-white text-xs font-medium px-2 py-1 rounded shadow-lg z-50"
                    style={{ top: `${top}px`, left: `${left}px` }}
                >
                    {label}
                </motion.div>,
                document.body
            )}
    </>
);

function MainSidebar() {
    const [hoveredLink, setHoveredLink] = useState<number | null>(null);
    const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
    const [menuPosition, setMenuPosition] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
    const [isMenuHovered, setIsMenuHovered] = useState<boolean>(false);
    const [hideTimeoutId, setHideTimeoutId] = useState<number | null>(null);
    const [isSmallScreen, setIsSmallScreen] = useState<boolean>(false);
    const [isScrollable, setIsScrollable] = useState<boolean>(false);
    const [canScrollUp, setCanScrollUp] = useState<boolean>(false);
    const [canScrollDown, setCanScrollDown] = useState<boolean>(false);
    const [tooltipIndex, setTooltipIndex] = useState<number | null>(null);
    const [tooltipSubIndex, setTooltipSubIndex] = useState<number | null>(null);
    const [tooltipPosition, setTooltipPosition] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
    const location = useLocation();
    const sidebarRef = useRef<HTMLDivElement>(null);

    // Explicitly typed navLinks array
    const navLinks: NavLinkItem[] = [
        { icon: <Calendar size={20} />, to: "/calendar", label: "Calendar" },
        { icon: <Users2 size={20} />, to: "/teamApp/dashboard", label: "Team" },
        {
            icon: <Building2 size={20} />,
            label: "Productivity",
            isProductivity: true,
            to: "",
            subLinks: [
                { icon: <Building2 size={16} />, to: "/productivity/crm/contacts", label: "CRM" },
                { icon: <FolderKanban size={16} />, to: "/productivity/projects", label: "Projects" },
            ],
        },
        { icon: <MessageSquare size={20} />, to: "/messenger", label: "Messenger" },
        { icon: <Antenna size={20} />, to: "/communication", label: "Communication" },
        { icon: <Mail size={20} />, to: "/email", label: "Mail System" },
        { icon: <BotMessageSquare size={22} />, to: "/solaris", label: "Solaris" },
        { icon: <Vault size={22} />, to: "/vault", label: "Vault" },
    ];

    // Utility functions
    const isTeamActive = (): boolean => {
        const teamPaths = [
            "/teamApp/dashboard",
            "/teamApp/meetingRoom",
            "/teamApp/users",
            "/teamApp/profile",
            "/teamApp/company",
        ];
        return teamPaths.some((path) => location.pathname.startsWith(path));
    };

    const isCommunicationActive = (): boolean => {
        const communicationPaths = [
            "/communication",
            "/communication/contacts",
            "/communication/calls",
            "/communication/sms",
            "/communication/sms/inbox",
            "/communication/sms/new-sms",
            "/communication/sms/scheduled",
            // "/communication/sms/deleted",
            "/communication/sms/tracking",
            "/communication/sms/template",
            "/communication/system-numbers",
            "/communication/voice-mail",
        ];
        return communicationPaths.some((path) => location.pathname.startsWith(path)) || location.pathname.startsWith("/communication/voice-mail");
    };

    const isVaultActive = (): boolean => {
        const vaultPaths = [
            "/vault",
            "/vault/files",
            "/vault/files/my-files",
            "/vault/files/recent",
            "/vault/files/shared",
            "/vault/files/Starred",
            "/vault/files/bin",
            "/vault/storage",
            "/vault/passwords",
            "/vault/Settings",
        ];
        return vaultPaths.some((path) => location.pathname.startsWith(path));
    };

    // Cleanup timeout on unmount
    useEffect(() => {
        return () => {
            if (hideTimeoutId !== null) window.clearTimeout(hideTimeoutId);
        };
    }, [hideTimeoutId]);

    // Check screen height
    const checkScreenHeight = () => {
        setIsSmallScreen(window.innerHeight < 620);
    };

    useEffect(() => {
        checkScreenHeight();
        window.addEventListener("resize", checkScreenHeight);
        return () => window.removeEventListener("resize", checkScreenHeight);
    }, []);

    // Check if sidebar content is scrollable
    const checkScrollable = () => {
        if (sidebarRef.current) {
            setIsScrollable(sidebarRef.current.scrollHeight > sidebarRef.current.clientHeight);
        }
    };

    useEffect(() => {
        checkScrollable();
    }, [expandedIndex, isSmallScreen]);

    // Track scroll position for arrow visibility
    useEffect(() => {
        const handleScroll = () => {
            if (sidebarRef.current) {
                const { scrollTop, scrollHeight, clientHeight } = sidebarRef.current;
                setCanScrollUp(scrollTop > 0);
                setCanScrollDown(scrollTop + clientHeight < scrollHeight);
            }
        };
        if (sidebarRef.current) {
            handleScroll(); // Initial check
            sidebarRef.current.addEventListener("scroll", handleScroll);
        }
        return () => {
            if (sidebarRef.current) {
                sidebarRef.current.removeEventListener("scroll", handleScroll);
            }
        };
    }, [sidebarRef]);

    // Scroll functions
    const scrollUp = () => {
        if (sidebarRef.current) {
            sidebarRef.current.scrollBy({ top: -100, behavior: "smooth" });
        }
    };

    const scrollDown = () => {
        if (sidebarRef.current) {
            sidebarRef.current.scrollBy({ top: 100, behavior: "smooth" });
        }
    };

    // Handle hover for productivity menu
    const handleProductivityHover = (index: number, event: React.MouseEvent<HTMLButtonElement>) => {
        if (hideTimeoutId !== null) {
            window.clearTimeout(hideTimeoutId);
            setHideTimeoutId(null);
        }
        const icon = event.currentTarget.querySelector(".icon-container");
        if (!icon) return;
        const rect = icon.getBoundingClientRect();
        setMenuPosition({ top: rect.top, left: rect.right + 16 });
        setHoveredLink(index);
    };

    const startHideTimeout = () => {
        if (!isMenuHovered) {
            const timeoutId = window.setTimeout(() => setHoveredLink(null), 800);
            setHideTimeoutId(timeoutId);
        }
    };

    // Handle tooltip hover for main links
    const handleLinkHover = (index: number, event: React.MouseEvent<HTMLElement>) => {
        const rect = event.currentTarget.getBoundingClientRect();
        setTooltipIndex(index);
        setTooltipSubIndex(null);
        setTooltipPosition({
            top: rect.top + rect.height / 2 - 10, // Center tooltip vertically
            left: rect.right + 8, // Position to the right of the sidebar
        });
    };

    // Handle tooltip hover for sublinks
    const handleSubLinkHover = (subIndex: number, event: React.MouseEvent<HTMLElement>) => {
        const rect = event.currentTarget.getBoundingClientRect();
        setTooltipIndex(null);
        setTooltipSubIndex(subIndex);
        setTooltipPosition({
            top: rect.top + rect.height / 2 - 10, // Center tooltip vertically
            left: rect.right + 8, // Position to the right of the sidebar
        });
    };

    const handleTooltipLeave = () => {
        setTooltipIndex(null);
        setTooltipSubIndex(null);
    };

    // SubLinkContent component
    const SubLinkContent: React.FC<{ subLink: NavLinkItem; isActive: boolean }> = ({ subLink, isActive }) => (
        <>
            <span className="text-primary-600 transition-transform duration-200 group-hover:scale-110">
                {subLink.icon}
            </span>
            <span className="text-sm font-medium">{subLink.label}</span>
            {isActive && (
                <motion.div
                    layoutId="activeIndicator"
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-primary-600"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
            )}
        </>
    );

    const Menu = () =>
        hoveredLink !== null &&
        navLinks[hoveredLink]?.isProductivity &&
        createPortal(
            <motion.div
                initial={{ opacity: 0, x: -10, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -10, scale: 0.95 }}
                transition={{ duration: 0.2, type: "spring", stiffness: 400, damping: 30 }}
                style={{ position: "fixed", top: menuPosition.top, left: menuPosition.left }}
                className="bg-white/90 dark:bg-gray-800/90 rounded-2xl shadow-[0_4px_25px_rgba(0,0,0,0.08)] dark:shadow-[0_4px_25px_rgba(0,0,0,0.15)] py-2 min-w-[180px] z-50 backdrop-blur-sm border border-white/50 dark:border-gray-700/50"
                onMouseEnter={() => {
                    setIsMenuHovered(true);
                    if (hideTimeoutId !== null) window.clearTimeout(hideTimeoutId);
                }}
                onMouseLeave={() => {
                    setIsMenuHovered(false);
                    startHideTimeout();
                }}
            >
                {navLinks[hoveredLink]?.subLinks?.map((subLink, idx) => (
                    <NavLink
                        key={idx}
                        to={subLink.to}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-2.5 relative group ${isActive
                                ? "bg-primary-50/80 dark:bg-gray-700/50 text-primary-600"
                                : "text-gray-700 dark:text-gray-200 hover:bg-primary-50/50 dark:hover:bg-gray-700/30"
                            } transition-all duration-150`
                        }
                    >
                        {({ isActive }) => <SubLinkContent subLink={subLink} isActive={isActive} />}
                    </NavLink>
                ))}
            </motion.div>,
            document.body
        );

    return (
        <div className="bg-white dark:bg-gray-800 fixed bottom-6 left-0 top-0 z-50 h-full w-20 flex items-center justify-center overflow-x-hidden overflow-y-hidden">
            <div className="relative">
                {isSmallScreen && isScrollable && canScrollUp && (
                    <button
                        className="absolute top-2 left-1/2 transform -translate-x-1/2 z-10 bg-white dark:bg-gray-800 rounded-full p-2 shadow-md opacity-70 hover:opacity-100 transition-opacity"
                        onClick={scrollUp}
                    >
                        <ChevronUp size={20} className="text-primary-600" />
                    </button>
                )}
                <div
                    ref={sidebarRef}
                    className="max-h-[90vh] overflow-y-auto overflow-x-hidden hide-scrollbar"
                    style={{
                        scrollbarWidth: "none", /* Firefox */
                        msOverflowStyle: "none", /* IE and Edge */
                    }}
                >
                    <nav className="flex flex-col space-y-6 bg-[#F2F4F7] dark:bg-gray-900 rounded-full py-6 px-1 h-auto w-[100%] items-center backdrop-blur-sm border border-white/40 dark:border-gray-700/40">
                        {navLinks.map((link, index) => {
                            const isActive = link.subLinks?.some((subLink) =>
                                location.pathname.startsWith(subLink.to)
                            );
                            return (
                                <div key={index} className="w-10">
                                    {link.isProductivity ? (
                                        <div
                                            className={`w-full flex flex-col items-center rounded-full relative group p-2 ${expandedIndex === index || isActive
                                                ? "bg-primary-100 text-primary-700"
                                                : "text-gray-700 hover:bg-primary-50"
                                                }`}
                                        >
                                            <Tooltip
                                                label={link.label}
                                                isVisible={tooltipIndex === index}
                                                top={tooltipPosition.top}
                                                left={tooltipPosition.left}
                                            >
                                                <motion.button
                                                    className="w-10 h-10 flex items-center justify-center rounded-full relative overflow-hidden text-primary-900 dark:text-primary-400 hover:bg-primary-500/10 hover:text-primary-600 transition-all duration-200"
                                                    whileHover={{ scale: 1.05 }}
                                                    whileTap={{ scale: 0.95 }}
                                                    onClick={() =>
                                                        setExpandedIndex((prev) => (prev === index ? null : index))
                                                    }
                                                    onMouseEnter={(e) => handleLinkHover(index, e)}
                                                    onMouseLeave={() => {
                                                        startHideTimeout();
                                                        handleTooltipLeave();
                                                    }}
                                                >
                                                    <motion.span
                                                        className="absolute inset-0 opacity-0"
                                                        animate={{ opacity: expandedIndex === index ? 1 : 0 }}
                                                        transition={{ duration: 0.2 }}
                                                    />
                                                    <span className="relative icon-container">{link.icon}</span>
                                                </motion.button>
                                            </Tooltip>
                                            <motion.div
                                                initial={false}
                                                animate={{
                                                    height: expandedIndex === index ? "auto" : 0,
                                                    opacity: expandedIndex === index ? 1 : 0,
                                                }}
                                                transition={{ duration: 0.3, ease: "easeInOut" }}
                                                className="overflow-hidden flex flex-col items-center mt-1 space-y-2"
                                            >
                                                {link.subLinks?.map((subLink, idx) => {
                                                    const isActiveSubLink = location.pathname.startsWith(subLink.to);
                                                    return (
                                                        <Tooltip
                                                            key={idx}
                                                            label={subLink.label}
                                                            isVisible={tooltipSubIndex === idx && expandedIndex === index}
                                                            top={tooltipPosition.top}
                                                            left={tooltipPosition.left}
                                                        >
                                                            <NavLink
                                                                to={subLink.to}
                                                                className={`w-8 h-8 flex items-center justify-center rounded-full ${isActiveSubLink
                                                                    ? "text-primary-700 bg-primary-400"
                                                                    : "text-gray-800 hover:bg-primary-400"
                                                                    } transition-all duration-200`}
                                                                onMouseEnter={(e) => handleSubLinkHover(idx, e)}
                                                                onMouseLeave={handleTooltipLeave}
                                                            >
                                                                {subLink.icon}
                                                            </NavLink>
                                                        </Tooltip>
                                                    );
                                                })}
                                            </motion.div>
                                        </div>
                                    ) : (
                                        <Tooltip
                                            label={link.label}
                                            isVisible={tooltipIndex === index}
                                            top={tooltipPosition.top}
                                            left={tooltipPosition.left}
                                        >
                                            <motion.div
                                                className="w-full h-10"
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.95 }}
                                                onMouseEnter={(e) => handleLinkHover(index, e)}
                                                onMouseLeave={handleTooltipLeave}
                                            >
                                                <NavLink
                                                    to={link.to}
                                                    onClick={() => {
                                                        if (link.to === "/calendar") {
                                                            window.postMessage(
                                                                { type: "SET_DAILY_VIEW", payload: false },
                                                                "*"
                                                            );
                                                        }
                                                    }}
                                                    className={({ isActive: isLinkActive }) => {
                                                        let isActive = isLinkActive;
                                                        if (link.to === "/teamApp/dashboard") isActive = isTeamActive();
                                                        else if (link.to === "/communication") isActive = isCommunicationActive();
                                                        else if (link.to === "/email") isActive = location.pathname.startsWith("/email");
                                                        else if (link.to === "/solaris") isActive = location.pathname.startsWith("/solaris");
                                                        else if (link.to === "/calendar") isActive = location.pathname.startsWith("/calendar");
                                                        else if (link.to === "/messenger") isActive = location.pathname.startsWith("/messenger");
                                                        else if (link.to === "/vault") isActive = isVaultActive();
                                                        return `w-full h-full flex items-center justify-center rounded-full relative overflow-hidden ${isActive
                                                            ? "bg-primary-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.35)]"
                                                            : "text-primary-900 dark:text-primary-400 hover:bg-primary-500/10 hover:text-primary-600"
                                                            } transition-all duration-200`;
                                                    }}
                                                >
                                                    <motion.span
                                                        className="absolute inset-0 bg-gradient-to-tr from-primary-600/20 to-transparent opacity-0"
                                                        whileHover={{ opacity: 1 }}
                                                        transition={{ duration: 0.2 }}
                                                    />
                                                    <span className="relative">{link.icon}</span>
                                                </NavLink>
                                            </motion.div>
                                        </Tooltip>
                                    )}
                                </div>
                            );
                        })}
                    </nav>
                </div>
                {isSmallScreen && isScrollable && canScrollDown && (
                    <button
                        className="absolute bottom-2 left-1/2 transform -translate-x-1/2 z-10 bg-white dark:bg-gray-800 rounded-full p-2 shadow-md opacity-70 hover:opacity-100 transition-opacity"
                        onClick={scrollDown}
                    >
                        <ChevronDown size={20} className="text-primary-600" />
                    </button>
                )}
            </div>
            <Menu />
        </div>
    );
}

export default MainSidebar;