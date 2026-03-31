import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import JobsTabCard from "./components/JobsTabCard";
import TabHeader from "@rofodio/ui/tab-header";
import { useJobs } from "@/lib/actions/jobs.actions";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import NoDataMsg from "@rofodio/ui/no-data";
import { Clipboard } from "lucide-react";
import UniPagination from "@rofodio/ui/uni-pagination";

function JobsTabs() {
    const navigate = useNavigate();
    const { id: projectId } = useParams<{ id: string }>();
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);

    const {
        data: jobsData,
        isPending,
        isError,
    } = useJobs({
        limit,
        page: page, // Convert to 0-based for API
        projectId,
    });

    const handlePageChange = (newPage: number) => {
        setPage(newPage);
    };

    const handleLimitChange = (newLimit: number) => {
        setLimit(newLimit);
        setPage(1);
    };

    if (isPending) {
        return (
            <div className="flex justify-center items-center h-64">
                <LoadingSpinner />
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex justify-center items-center h-64 text-red-500">
                Error loading jobs. Please try again later.
            </div>
        );
    }

    return (
        <div className="space-y-6 mt-4">
            <TabHeader
                title="JOBS"
                subtitle={`${jobsData?.pagination?.totalDocs || 0} Jobs in total`}
                showFilters={false}
                buttonProps={{
                    label: "Add Job",
                    onClick: () => navigate("jobs/new"),
                }}
            />
            {jobsData?.data.length === 0 ? (
                <NoDataMsg
                    icon={Clipboard}
                    title="No Jobs Available"
                    message="Get started by creating your first Job"
                />
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {jobsData?.data.map((job) => <JobsTabCard key={job._id} job={job} />)}
                </div>
            )}

            {jobsData?.pagination && jobsData?.pagination?.totalPages > 1 && (
                <div className="mt-4">
                    <UniPagination
                        paginationMeta={{
                            currentPage: jobsData.pagination.currentPage,
                            limit: jobsData.pagination.limit,
                            totalDocs: jobsData.pagination.totalDocs,
                            totalPages: jobsData.pagination.totalPages,
                            hasNextPage: jobsData.pagination.hasNextPage,
                            hasPrevPage: jobsData.pagination.hasPrevPage,
                        }}
                        onPageChange={handlePageChange}
                        onLimitChange={handleLimitChange}
                        showLimitControl={true}
                        className="justify-between"
                    />
                </div>
            )}
        </div>
    );
}

export default JobsTabs;
