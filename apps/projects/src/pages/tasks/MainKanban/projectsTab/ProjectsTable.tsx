import { useState } from "react";
import { UniTable } from "@rofodio/ui/uni-table";
import { useNavigate } from "react-router-dom";
import { useProjects } from "@/lib/actions/projects.actions";
import { Project } from "@/types/project.type";

function ProjectsTable() {
  const [page, setPage] = useState(1);
  const navigate = useNavigate();

  const { data: projectsData, isPending: isLoading } = useProjects({
    page,
    limit: 10,
  });

  const tableColumns = [
    {
      key: "name",
      label: "Name",
      sortable: true,
      render: (item: Project) => (
        <div
          className="cursor-pointer"
          onClick={() => navigate(`board?type=project&id=${item._id}`)}
        >
          {item.name}
        </div>
      ),
    },
    { key: "description", label: "Description", sortable: true },
    {
      key: "projectManager",
      label: "Project Manager",
      render: (item: Project) => item.projectManager?.user.fullName,
    },
    {
      key: "tasks",
      label: "Tasks",
      render: (item: Project) => item.tasks.length,
    },
    {
      key: "createdAt",
      label: "Created At",
      sortable: true,
      render: (item: Project) =>
        item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "-",
    },
  ];

  const tableData =
    projectsData?.data.map((project) => ({
      ...project,
      id: project._id, // For UniTable compatibility
    })) ?? [];

  return (
    <>
      <UniTable
        data={tableData}
        columns={tableColumns}
        page={page}
        totalPages={projectsData?.pagination?.totalPages ?? 1}
        onPageChange={setPage}
        totalItems={projectsData?.pagination?.totalDocs ?? 0}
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

export default ProjectsTable;
