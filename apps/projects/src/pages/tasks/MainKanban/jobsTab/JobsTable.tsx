import { useState } from "react";
import { UniTable } from "@rofodio/ui/uni-table";
import { useNavigate } from "react-router-dom";
import { useJobs } from "@/lib/actions/jobs.actions";
import Job from "@/types/job.type";

function JobsTable() {
  const [page, setPage] = useState(1);
  const navigate = useNavigate();

  const { data: JobsData, isPending: isLoading } = useJobs({
    page,
    limit: 10,
  });

  const tableColumns = [
    {
      key: "name",
      label: "Name",
      sortable: true,
      render: (item: Job) => (
        <div
          className="cursor-pointer"
          onClick={() => navigate(`board?type=job&id=${item._id}`)}
        >
          {item.title}
        </div>
      ),
    },
    { key: "description", label: "Description", sortable: true },
    {
      key: "teamManager",
      label: "Team Manager",
      render: (item: Job) =>
        typeof item.teamManager === "object" &&
          item.teamManager !== null &&
          "user" in item.teamManager
          ? item.teamManager.user.fullName
          : "-",
    },
    {
      key: "tasks",
      label: "Tasks",
      render: (item: Job) => item.tasks.length,
    },
    {
      key: "createdAt",
      label: "Created At",
      sortable: true,
      render: (item: Job) =>
        item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "-",
    },
  ];

  const tableData =
    JobsData?.data.map((job) => ({
      ...job,
      id: job._id, // For UniTable compatibility
    })) ?? [];

  return (
    <>
      <UniTable
        data={tableData}
        columns={tableColumns}
        page={page}
        totalPages={JobsData?.pagination?.totalPages ?? 1}
        onPageChange={setPage}
        totalItems={JobsData?.pagination?.totalDocs ?? 0}
        rowsPerPage={10}
        isLoading={isLoading}
        defaultSortDescriptor={{
          column: "name",
          direction: "ascending",
        }}
      />
    </>
  );
}

export default JobsTable;
