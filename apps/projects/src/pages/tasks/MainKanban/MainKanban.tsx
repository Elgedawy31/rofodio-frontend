import React, { useState, Suspense, useMemo, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getTabComponent, tabsConfig } from "./MainTasksTabsConfig";
import Container from "@rofodio/ui/container";
import useHandleQueryParams from "@/hooks/useHandleQueryParams";
import UniPagination from "@rofodio/ui/uni-pagination";
import { useProjects } from "@/lib/actions/projects.actions";
import { useJobs } from "@/lib/actions/jobs.actions";
import CardContainer from "@rofodio/ui/card-container";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import { mainPath } from "@/types/constants";

// Define types for our API response
interface PaginationMeta {
    currentPage: number;
    limit: number;
    totalDocs: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
}

interface ApiResponse<T> {
    message: string;
    status: number;
    error: boolean;
    pagination: PaginationMeta;
    data: T[];
}

// Define interfaces for projects and jobs based on your actual data structure
interface Project {
    _id: string;
    name: string;
    status: string;
    dueDate?: string;
    createdAt: string;
    [key: string]: any;
}

interface Job {
    _id: string;
    name: string;
    status: string;
    dueDate?: string;
    createdAt: string;
    [key: string]: any;
}

// Type aliases for the API responses
type ProjectsResponse = ApiResponse<Project>;
type JobsResponse = ApiResponse<Job>;

function MainKanban() {
    const navigate = useNavigate();
    const { searchParams, updateQueryParam } = useHandleQueryParams();
    const activeTab = searchParams.get("activeTab");
    const [selectedTab, setSelectedTab] = useState(activeTab || "projects");

    // Pagination state
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(12);

    // Fetch data based on selected tab
    const { data: projectsData, isPending: projectsLoading } = useProjects({ page, limit });

    const { data: jobsData, isPending: jobsLoading } = useJobs({ page, limit });

    // Determine which data to use based on selected tab
    const currentData = selectedTab === "projects" ? projectsData : jobsData;
    const isLoading = selectedTab === "projects" ? projectsLoading : jobsLoading;

    // Extract pagination and items from the API response
    const paginationMeta = currentData?.pagination || {
        currentPage: 1,
        limit: 12,
        totalDocs: 0,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
    };

    const items = currentData?.data || [];

    const handleTabChange = useCallback(
        (key: string) => {
            setSelectedTab(key);
            updateQueryParam("activeTab", key);
            // Reset pagination when changing tabs
            setPage(1);
        },
        [updateQueryParam]
    );

    // Sync the tab with the URL when the user navigates back/forward
    useEffect(() => {
        // This effect runs whenever the URL changes
        const currentTab = searchParams.get("activeTab") || "projects";
        setSelectedTab(currentTab);
    }, [searchParams]);

    // Fetch data when tab, page, or limit changes
    useEffect(() => {
        // The data will be fetched automatically by the hooks
    }, [selectedTab, page, limit]);

    const handlePageChange = (newPage: number) => {
        setPage(newPage);
    };

    const handleLimitChange = (newLimit: number) => {
        setLimit(newLimit);
        setPage(1); // Reset to first page when changing limit
    };

    // Navigate to item detail page
    const handleItemClick = (id: string) => {
        const type = selectedTab === "projects" ? "project" : "job";
        navigate(`${mainPath}/kanban/board?type=${type}&id=${id}`);
    };

    // Function to get initials from name
    const getInitials = (name: string) => {
        if (!name) return "?";
        return name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .substring(0, 2);
    };

    // Function to calculate days remaining
    const getDaysRemaining = (endDate: string) => {
        if (!endDate) return null;
        const end = new Date(endDate);
        const today = new Date();
        const diffTime = end.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    // Function to get status color
    const getStatusColor = (item: any) => {
        if (selectedTab === "projects") {
            if (item.type === "commercial")
                return "bg-gradient-to-r from-blue-500 to-cyan-400 dark:from-blue-600 dark:to-cyan-500";
            return "bg-gradient-to-r from-green-500 to-emerald-400 dark:from-green-600 dark:to-emerald-500";
        } else {
            if (item.accounting && item.accounting.remaining <= 0)
                return "bg-gradient-to-r from-red-500 to-pink-500 dark:from-red-600 dark:to-pink-600";
            return "bg-gradient-to-r from-amber-500 to-yellow-400 dark:from-amber-600 dark:to-yellow-500";
        }
    };

    return (
        <Container>
            <CardContainer>
                {/* Header with Tabs */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 md:mb-0">
                        {selectedTab === "projects" ? "Projects" : "Jobs"} Dashboard
                    </h1>

                    <div className="flex bg-white dark:bg-gray-800 rounded-full p-1 shadow-sm">
                        {tabsConfig.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => handleTabChange(tab.id)}
                                className={`px-6 py-2 text-sm font-medium rounded-full transition-all duration-200 ${selectedTab === tab.id
                                    ? "bg-blue-600 text-white shadow-md"
                                    : "text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
                                    }`}>
                                <div className="flex items-center gap-2">
                                    {tab.id === "projects" ? (
                                        <svg
                                            className="w-4 h-4"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                            xmlns="http://www.w3.org/2000/svg">
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                                        </svg>
                                    ) : (
                                        <svg
                                            className="w-4 h-4"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                            xmlns="http://www.w3.org/2000/svg">
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                                        </svg>
                                    )}
                                    {tab.label}
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Items Grid */}
                {isLoading ? (
                    <div className="flex justify-center items-center min-h-[400px] w-full">
                        <div className="flex flex-col items-center w-full">
                            <LoadingSpinner />
                            <p className="mt-4 text-gray-500 dark:text-gray-400">Loading {selectedTab}...</p>
                        </div>
                    </div>
                ) : items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center bg-white dark:bg-gray-800 rounded-2xl">
                        <div className="w-24 h-24 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-6">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-12 w-12 text-gray-400"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor">
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={1.5}
                                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                                />
                            </svg>
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No {selectedTab} found</h3>
                        <p className="text-gray-500 dark:text-gray-400 max-w-md mb-6">
                            There are no {selectedTab} available. Create a new one to get started...
                        </p>
                        {/* <button className="px-6 py-2 bg-blue-600 text-white rounded-full font-medium hover:bg-blue-700 transition-colors">
                            Create New {selectedTab === "projects" ? "Project" : "Job"}
                        </button> */}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {items.map((item: any) => (
                            <div
                                key={item._id}
                                onClick={() => handleItemClick(item._id)}
                                className="bg-white dark:bg-gray-900 rounded-xl overflow-hidden shadow-md hover:shadow-lg dark:shadow-blue-900/5 dark:hover:shadow-blue-900/10 hover:translate-y-[-2px] transition-all duration-200 cursor-pointer flex flex-col h-full">
                                {/* Card Header with Gradient */}
                                <div className={`h-1.5 ${getStatusColor(item)}`}></div>

                                <div className="p-5 flex-grow">
                                    {/* Title and Budget */}
                                    <div className="flex justify-between items-start mb-4">
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white line-clamp-2">
                                            {/* Handle both name and title properties for compatibility */}
                                            {item.name || item.title || "Untitled"}
                                        </h3>
                                        {(item.budget || (item.accounting && item.accounting.contract)) && (
                                            <div className="px-3 py-1 bg-blue-600 text-white rounded-full text-sm font-medium">
                                                ${(item.budget || (item.accounting && item.accounting.contract) || 0).toLocaleString()}
                                            </div>
                                        )}
                                    </div>

                                    {/* Tags */}
                                    <div className="flex flex-wrap gap-2 mb-4">
                                        {selectedTab === "projects" && item.type && (
                                            <span className="px-3 py-1 text-xs font-medium rounded-full bg-purple-600 text-white">
                                                {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
                                            </span>
                                        )}
                                        {item.tags && item.tags.length > 0 && (
                                            <span className="px-3 py-1 text-xs font-medium rounded-full bg-black text-white">
                                                {item.tags[0].name}
                                            </span>
                                        )}
                                    </div>

                                    {/* Description or Location */}
                                    <div className="mb-4">
                                        {selectedTab === "projects" && item.address && (
                                            <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                                                <svg
                                                    className="w-4 h-4 mr-2 text-gray-400 dark:text-gray-500"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    viewBox="0 0 24 24"
                                                    xmlns="http://www.w3.org/2000/svg">
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth="2"
                                                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth="2"
                                                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                                                </svg>
                                                <span className="uppercase">
                                                    {item.address.city}, {item.address.state}
                                                </span>
                                            </div>
                                        )}
                                        {selectedTab === "jobs" && item.description && (
                                            <div className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">{item.description}</div>
                                        )}
                                    </div>
                                </div>

                                {/* Card Footer */}
                                <div className="px-5 py-3 border-t border-gray-100 dark:border-gray-800">
                                    <div className="flex justify-between items-center">
                                        {/* Date Info */}
                                        <div className="flex items-center">
                                            <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                                                <svg
                                                    className="w-3.5 h-3.5 mr-1.5 text-gray-400 dark:text-gray-500"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    viewBox="0 0 24 24"
                                                    xmlns="http://www.w3.org/2000/svg">
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth="2"
                                                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                                                </svg>
                                                {item.estimatedEndDate && getDaysRemaining(item.estimatedEndDate) !== null && (
                                                    <span>{getDaysRemaining(item.estimatedEndDate)} days left</span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Team Members */}
                                        <div className="flex -space-x-2">
                                            {item.teamMembers &&
                                                item.teamMembers.slice(0, 3).map((member: any, index: number) => (
                                                    <div
                                                        key={index}
                                                        className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-xs text-white border-2 border-white dark:border-gray-900"
                                                        title={member.user?.fullName || "Team Member"}>
                                                        {getInitials(member.user?.fullName || "")}
                                                    </div>
                                                ))}
                                            {item.teamMembers && item.teamMembers.length > 3 && (
                                                <div className="w-7 h-7 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-xs text-gray-600 dark:text-gray-200 border-2 border-white dark:border-gray-900">
                                                    +{item.teamMembers.length - 3}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Pagination Section */}
                {!isLoading && items.length > 0 && (
                    <div className="flex justify-center mt-8">
                        <UniPagination
                            paginationMeta={paginationMeta}
                            onPageChange={handlePageChange}
                            onLimitChange={handleLimitChange}
                            showLimitControl={true}
                        />
                    </div>
                )}
            </CardContainer>
        </Container>
    );
}

export default MainKanban;
