import React, { useCallback } from 'react';
import { NavLink } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import {
    Users, LayoutDashboard, UserRound, Presentation,
    Building, Contact2, UserCheck, Briefcase, Zap, LayoutGrid,
    SquarePen,
    Inbox,
    PhoneCall,
    BookUser,
    CalendarClock,
    Trash2,
    Clock1,
    NotepadTextDashed,
    Headset,
    MessageSquareText,
    HardDrive,
    Lock,
    File,
    FileText,
    Clock,
    Share,
    Star,
    SquareDashedKanban,
    Voicemail,
} from "lucide-react";
import { BsKanban } from "react-icons/bs";
import { MdOutlineDraw } from "react-icons/md";
import SidebarLinkGroup from "./SidebarLinkGroup"

interface SidebarLinksProps {
    isWorkspaceAdmin?: boolean;
    setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
    setSidebarExpanded: React.Dispatch<React.SetStateAction<boolean>>;
    sidebarExpanded: boolean;
}

interface LinkItem {
    name: string;
    icon: React.ReactElement;
    path: string;
    exact: boolean;
    query: string;
    adminOnly?: boolean;
}

interface LinkGroup {
    name: string;
    icon: React.ReactElement;
    items: LinkItem[];
    adminOnly?: boolean;
}

interface AppLinks {
    teamApp: (LinkItem | LinkGroup)[];
    crm: (LinkItem | LinkGroup)[];
    projects: (LinkItem | LinkGroup)[];
    communication: (LinkItem | LinkGroup)[];
    vault: (LinkItem | LinkGroup)[];
}


const iconSize = 18;

const teamAppMainPath = "/teamApp";
const crmMainPath = "/productivity/crm";
const projectsMainPath = "/productivity/projects";
const communicationMainPath = '/communication'
const vaultMainPath = '/vault'


const appslinks: AppLinks = {
    teamApp: [
        {
            name: "Dashboard",
            icon: <LayoutDashboard size={iconSize} />,
            path: `${teamAppMainPath}/dashboard`,
            exact: true,
            query: "",
        },
        {
            name: "Meeting Room",
            icon: <Presentation size={iconSize} />,
            path: `${teamAppMainPath}/meetingRoom`,
            exact: true,
            query: "",
        },
        {
            name: "Users",
            icon: <Users size={iconSize} />,
            path: `${teamAppMainPath}/users`,
            exact: true,
            query: "",
            adminOnly: true,
        },
        {
            name: "Profile",
            icon: <UserRound size={iconSize} />,
            path: `${teamAppMainPath}/profile`,
            exact: true,
            query: "",
        },
        {
            name: "Company",
            icon: <Building size={iconSize} />,
            path: `${teamAppMainPath}/company`,
            exact: true,
            query: "",
            adminOnly: true,
        },
    ],
    crm: [
        {
            name: "All Contacts",
            icon: <Users size={iconSize} />,
            path: `${crmMainPath}/contacts`,
            exact: true,
            query: "",
        },
        {
            name: "Lead",
            icon: <Contact2 size={iconSize} />,
            path: `${crmMainPath}/contacts`,
            query: "?ty=LEAD",
            exact: false,
        },
        {
            name: "Prospect",
            icon: <UserCheck size={iconSize} />,
            path: `${crmMainPath}/contacts`,
            query: "?ty=PROSPECT",
            exact: false,
        },
        {
            name: "Client",
            icon: <Briefcase size={iconSize} />,
            path: `${crmMainPath}/contacts`,
            query: "?ty=CLIENT",
            exact: false,
        },
        {
            name: "Automation",
            icon: <Zap size={iconSize} />,
            path: `${crmMainPath}/automation`,
            query: "",
            exact: false,
        },
    ],
    projects: [
        {
            name: "Projects",
            icon: <LayoutGrid size={iconSize} />,
            path: `${projectsMainPath}`,
            query: "",
            exact: true,
        },
        {
            name: "FlowChart",
            icon: <MdOutlineDraw size={iconSize} />,
            path: `${projectsMainPath}/flowCharts`,
            query: "",
            exact: true,
        },
        {
            name: "Tasks",
            icon: <BsKanban size={iconSize} />,
            path: `${projectsMainPath}/kanban`,
            query: "",
            exact: true,
        },
        {
            name: "Kanban Templates",
            icon: <SquareDashedKanban size={iconSize} />,
            path: `${projectsMainPath}/kanban/templates`,
            query: "",
            exact: true,
        },
    ],
    communication: [
        {
            name: "Dashboard",
            icon: <LayoutDashboard size={iconSize} />,
            path: `${communicationMainPath}`,
            exact: true,
            query: ""
        },
        {
            name: "Contacts",
            icon: <BookUser size={iconSize} />,
            path: `${communicationMainPath}/contacts`,
            exact: false,
            query: ""
        },
        {
            name: "Calls",
            icon: <PhoneCall size={iconSize} />,
            path: `${communicationMainPath}/calls`,
            exact: false,
            query: ""
        },
        // SMS Group
        {
            name: "SMS",
            icon: <MessageSquareText size={iconSize} />,
            items: [
                {
                    name: "New SMS",
                    icon: <SquarePen size={iconSize} />,
                    path: `${communicationMainPath}/sms/new-sms`,
                    exact: true,
                    query: ""
                },
                {
                    name: "Inbox",
                    icon: <Inbox size={iconSize} />,
                    path: `${communicationMainPath}/sms/inbox`,
                    exact: true,
                    query: ""
                },
                {
                    name: "Scheduled",
                    icon: <CalendarClock size={iconSize} />,
                    path: `${communicationMainPath}/sms/scheduled`,
                    exact: true,
                    query: ""
                },
                // {
                //     name: "Deleted",
                //     icon: <Trash2 size={iconSize} />,
                //     path: `${communicationMainPath}/sms/deleted`,
                //     exact: true,
                //     query: "",
                //     adminOnly: true
                // },
                {
                    name: "Tracking",
                    icon: <Clock1 size={iconSize} />,
                    path: `${communicationMainPath}/sms/tracking`,
                    exact: true,
                    query: ""
                },
                {
                    name: "Templates",
                    icon: <NotepadTextDashed size={iconSize} />,
                    path: `${communicationMainPath}/sms/template`,
                    exact: true,
                    query: ""
                }
            ]
        },
        // System numbers
        {
            name: "System Numbers",
            icon: <Headset size={iconSize} />,
            path: `${communicationMainPath}/system-numbers`,
            exact: true,
            query: "",
            adminOnly: true
        },
        {
            name: "Voice Mail",
            icon: <Voicemail size={iconSize} />,
            path: `${communicationMainPath}/voice-mail`,
            exact: true,
            query: "",
            adminOnly: false
        },
    ],
    vault: [
        {
            name: "Dashboard",
            icon: <LayoutDashboard size={iconSize} />,
            path: `${vaultMainPath}`,
            exact: true,
            query: ""
        },
        // Files Group
        {
            name: "Files",
            icon: <File size={iconSize} />,
            items: [
                {
                    name: "My Files",
                    icon: <FileText size={iconSize} />,
                    path: `${vaultMainPath}/files/my-files`,
                    exact: true,
                    query: ""
                },
                {
                    name: "Recent",
                    icon: <Clock size={iconSize} />,
                    path: `${vaultMainPath}/files/recent`,
                    exact: true,
                    query: ""
                },
                {
                    name: "Shared with me",
                    icon: <Share size={iconSize} />,
                    path: `${vaultMainPath}/files/shared`,
                    exact: true,
                    query: ""
                },
                {
                    name: "Starred",
                    icon: <Star size={iconSize} />,
                    path: `${vaultMainPath}/files/Starred`,
                    exact: true,
                    query: "",
                    adminOnly: true
                },
                {
                    name: "Bin",
                    icon: <Trash2 size={iconSize} />,
                    path: `${vaultMainPath}/files/bin`,
                    exact: true,
                    query: ""
                }
            ]
        },
        {
            name: "Storage",
            icon: <HardDrive size={iconSize} />,
            path: `${vaultMainPath}/storage`,
            exact: true,
            query: "",
            adminOnly: false
        },
        {
            name: "Passwords",
            icon: <Lock size={iconSize} />,
            path: `${vaultMainPath}/passwords`,
            exact: true,
            query: "",
            adminOnly: false
        },
        // { commented temporarly
        //   name: "Settings",
        //   icon: <Settings size={iconSize} />,
        //   path: `${vaultMainPath}/settings`,
        //   exact: true,
        //   query: "",
        //   adminOnly: false
        // }
    ]
};

const SidebarLinks = ({ isWorkspaceAdmin = false, setSidebarOpen, setSidebarExpanded, sidebarExpanded }: SidebarLinksProps) => {
    const { pathname, search } = useLocation();

    const handleLinkClick = useCallback(async () => {
        if (window.innerWidth < 1025) {
            setSidebarOpen(false);
        }
    }, [setSidebarOpen]);

    const renderLinkItem = (item: LinkItem | LinkGroup, index: number) => {
        if ('adminOnly' in item && item.adminOnly && !isWorkspaceAdmin) return null;

        if ('items' in item) {
            // This is a link group
            return (
                <SidebarLinkGroup
                    key={index}
                    activecondition={false}
                    sidebarExpanded={sidebarExpanded}
                >
                    {(handleClick: () => void, open: boolean) => (
                        <>
                            <a
                                href="#0"
                                className={`block text-gray-800 dark:text-gray-100 truncate transition duration-150 ${pathname.includes(item.name.toLowerCase())
                                    ? ""
                                    : "hover:text-gray-900 dark:hover:text-white"
                                    }`}
                                onClick={(e) => {
                                    e.preventDefault();
                                    handleClick();
                                    // Expand sidebar if not already expanded when clicking SMS
                                    if (item.name === "SMS") {
                                        // setSidebarExpanded(true);
                                    }
                                }}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="grow flex items-center">
                                        {React.cloneElement(item.icon, {
                                            className: `shrink-0 ${pathname.includes(item.name.toLowerCase())
                                                ? "text-primary-500"
                                                : "text-gray-400 dark:text-gray-500"
                                                }`,
                                        })}
                                        <span className="text-sm font-medium ml-4 lg:sidebar-expanded:opacity-100 2xl:opacity-100 duration-200">
                                            {item.name}
                                        </span>
                                    </div>
                                    <div className="flex shrink-0 ml-2">
                                        <svg
                                            className={`w-3 h-3 shrink-0 ml-1 fill-current text-gray-400 dark:text-gray-500 ${open && "rotate-180"
                                                }`}
                                            viewBox="0 0 12 12"
                                        >
                                            <path d="M5.9 11.4L.5 6l1.4-1.4 4 4 4-4L11.3 6z" />
                                        </svg>
                                    </div>
                                </div>
                            </a>
                            <div className={`${open && sidebarExpanded ? "pl-2" : ""} ${!open ? 'hidden' : ''}`}>
                                <ul className="mt-3">
                                    {item.items.map((subItem, subIndex) => {
                                        if (subItem.adminOnly && !isWorkspaceAdmin) return null;
                                        return renderLinkItem(subItem, subIndex);
                                    })}
                                </ul>
                            </div>
                        </>
                    )}
                </SidebarLinkGroup>
            );
        }

        // Regular link item
        const isActive = item.exact
            ? pathname === item.path && search === (item.query || "")
            : pathname.startsWith(item.path) && (item.query ? search === item.query : true);
        return (
            <li
                key={index}
                className={` ${sidebarExpanded ? 'pl-4 pr-3' : ' w-full px-1'}   py-2 rounded-lg mb-0.5 last:mb-0 bg-[linear-gradient(135deg,var(--tw-gradient-stops))] ${isActive
                    ? "from-primary-500/[0.12] dark:from-primary-500/[0.24] to-primary-500/[0.04]"
                    : ""
                    }`}
            >
                <NavLink
                    end={item.exact}
                    to={{
                        pathname: item.path,
                        search: item.query || undefined,
                    }}
                    onClick={handleLinkClick}
                    className={`block text-gray-800 dark:text-gray-100 truncate transition duration-150 ${isActive ? "" : "hover:text-gray-900 dark:hover:text-white"
                        }`}
                >
                    <div className={`flex items-center justify-between px-1 `}>
                        <div className="grow flex items-center">
                            {React.cloneElement(item.icon, {
                                className: `shrink-0 ${isActive
                                    ? "text-primary-500"
                                    : "text-gray-400 dark:text-gray-500"
                                    }`,
                            })}
                            <span className="text-sm font-medium ml-4 lg:sidebar-expanded:opacity-100 2xl:opacity-100 duration-200">
                                {item.name}
                            </span>
                        </div>
                    </div>
                </NavLink>
            </li>
        );
    };

    const renderAppLinks = (app: keyof AppLinks) => {
        const pathMatch = {
            teamApp: 'teamApp',
            crm: 'crm',
            projects: 'productivity/projects',
            communication: 'communication',
            vault: 'vault'
        };

        if (!pathname.includes(pathMatch[app])) {
            return null;
        }

        return (
            <ul className="mt-3">
                {appslinks[app].map((item, index) => renderLinkItem(item, index))}
            </ul>
        );
    };

    return (
        <div>
            {renderAppLinks('teamApp')}
            {renderAppLinks('crm')}
            {renderAppLinks('projects')}
            {renderAppLinks('communication')}
            {renderAppLinks('vault')}
        </div>
    );
};

export default SidebarLinks;