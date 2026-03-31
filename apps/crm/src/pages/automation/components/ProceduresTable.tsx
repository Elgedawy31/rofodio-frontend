import { useState, useMemo } from "react";
import { UniTable } from "@rofodio/ui/uni-table";
import { Button, Tooltip } from "@heroui/react";
import { Pencil, Trash2 } from "lucide-react";
import DeleteModal from "@rofodio/ui/del-modal";
import { useDeleteProcedure, useProcedures } from "@/lib/actions/procedures.actions";
import toast from "react-hot-toast";

import { useNavigate } from "react-router-dom";
import { Procedure } from "@/types/procedure.types";
import { truncateText } from '@rofodio/utils/truncate.tsx';
import { formatRelativeTime } from "@/utils/date";
import { mainPath } from "@/types/constants";
import { showErrorToast } from "@rofodio/ui/show-error-toast";

function ProceduresTable() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedProcedure, setSelectedProcedure] = useState<Procedure | null>(null);

  const { data: proceduresData, isPending: isLoading } = useProcedures({
    page,
    limit: 10,
  });

  const { deleteProcedure, isPending: isDeleting } = useDeleteProcedure({ id: selectedProcedure?._id });

  const handleDelete = async () => {
    if (!selectedProcedure) return;

    try {
      await deleteProcedure({});
      toast.success("Procedure deleted successfully");
    } catch (error) {
      console.error("Error deleting procedure:", error);
      showErrorToast("Failed to delete procedure");
    } finally {
      setIsDeleteOpen(false);
      setSelectedProcedure(null);
    }
  };

  // Map the data to include id field required by UniTable
  const tableData = useMemo(() => {
    return (
      proceduresData?.data.map((procedure) => ({
        ...procedure,
        id: procedure.id, // Map _id to id for UniTable
      })) ?? []
    );
  }, [proceduresData?.data]);

  const columns = [
    {
      key: "name",
      label: "Name",
      sortable: true,
      render: (item: Procedure) => <> {truncateText(item.name as string, 20)} </>,
    },
    {
      key: "description",
      label: "Description",
      sortable: true,
      render: (item: Procedure) => (
        <span className="text-gray-400"> {truncateText(item.description as string, 30)} </span>
      ),
    },
    {
      key: "createdAt",
      label: "Created At",
      sortable: true,
      render: (item: Procedure) => <span className="text-gray-400"> {formatRelativeTime(item.createdAt)} </span>,
    },
    {
      key: "actionsCount",
      label: "Actions Count",
      sortable: true,
      render: (item: Procedure) => (
        <div className="px-2 py-1 rounded-full text-center text-sm bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-300">
          {item.flow.nodes?.length || 0}
        </div>
      ),
    },
    {
      key: "firstAction",
      label: "First Action",
      render: (item: Procedure) => {
        const firstAction = item.flow.nodes?.[0];

        return firstAction ? (
          <>
            <Tooltip
              content={
                <div className="p-2 max-w-xs">
                  <h4 className="font-medium mb-2 text-sm border-b pb-1">Workflow Actions</h4>
                  <ul className="space-y-1.5">
                    {item.flow.nodes?.map((node, index) => (
                      <li key={index} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-primary-500 flex-shrink-0" />
                        <span className="text-sm truncate">{node.type.split("_").join(" ")}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              }>
              <div className="flex flex-col cursor-help">
                <span className="font-medium">{firstAction.type.split("_").join(" ")}</span>
              </div>
            </Tooltip>
          </>
        ) : (
          <span className="text-gray-400">No actions</span>
        );
      },
    },
    {
      key: "tableActions",
      label: "Actions",
      render: (item: Procedure) => (
        <div className="flex gap-2">
          <Button
            isIconOnly
            size="sm"
            variant="light"
            onPress={() => navigate(`${mainPath}/automation/procedures/${item._id}`)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            isIconOnly
            size="sm"
            variant="light"
            color="danger"
            onPress={() => {
              setSelectedProcedure(item);
              setIsDeleteOpen(true);
            }}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="w-full">
      <UniTable
        data={tableData}
        columns={columns}
        page={page}
        totalPages={proceduresData?.pagination?.totalPages ?? 1}
        onPageChange={setPage}
        totalItems={proceduresData?.pagination?.totalDocs ?? 0}
        rowsPerPage={10}
        isLoading={isLoading}
        defaultSortDescriptor={{
          column: "createdAt",
          direction: "descending",
        }}
      />
      {/* Delete Modal */}
      <DeleteModal
        isOpen={isDeleteOpen}
        onOpenChange={() => setIsDeleteOpen(!isDeleteOpen)}
        onClose={() => {
          setIsDeleteOpen(false);
          setSelectedProcedure(null);
        }}
        deleteHandler={handleDelete}
        isPending={isDeleting}
        deleteMessage={`Are you sure you want to delete procedure "${selectedProcedure?.name}"?`}
      />
    </div>
  );
}

export default ProceduresTable;