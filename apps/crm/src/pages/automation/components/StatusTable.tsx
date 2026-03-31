import { useState } from "react";
import DeleteModal from "@rofodio/ui/del-modal";
import { UniTable } from "@rofodio/ui/uni-table";
import { Button } from "@heroui/button";
import { Pencil, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { type Status } from "@/types/status.type";
import { useDeleteStatus, useStatuses } from "@/lib/actions/status.actions";
import toast from "react-hot-toast";
import { Icon } from "@/utils/iconUtils";
import { showErrorToast } from "@rofodio/ui/show-error-toast";

function StatusTable() {
  const [page, setPage] = useState(1);
  const navigate = useNavigate();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<Status | null>(null);

  const { data: statusData, isPending: isLoading } = useStatuses({
    page,
    limit: 10,
  });

  const { deleteStatus, isPending: isDeleting } = useDeleteStatus({
    id: selectedStatus?._id ?? "",
  });

  const handleDelete = async () => {
    if (!selectedStatus) return;

    try {
      await deleteStatus({});
      toast.success("Status deleted successfully");
      setIsDeleteOpen(false);
      setSelectedStatus(null);
    } catch (error) {
      console.error("Error deleting status:", error);
      showErrorToast("Failed to delete status");
    }
  };

  const tableColumns = [
    { key: "name", label: "Name", sortable: true },
    {
      key: "category",
      label: "Category",
      sortable: true,
      render: (item: Status) => <>{item?.category?.name || "-"}</>,
    },
    {
      key: "icon",
      label: "Icon",
      render: (item: Status) => (
        <div className="text-sm text-gray-600">
          <Icon name={item.icon} />
        </div>
      ),
    },
    {
      key: "actions",
      label: "Action",
      render: (item: Status) => (
        <div className="flex gap-2">
          <Button
            onPress={() => navigate(`status/${item._id}`)}
            isIconOnly
            size="sm"
            variant="light"
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            isIconOnly
            size="sm"
            variant="light"
            color="danger"
            onPress={() => {
              setSelectedStatus(item);
              setIsDeleteOpen(true);
            }}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  const tableData =
    statusData?.data.map((status) => ({
      ...status,
      id: status._id, // Map _id to id for UniTable compatibility
    })) ?? [];

  return (
    <>
      <UniTable
        data={tableData}
        columns={tableColumns}
        page={page}
        totalPages={statusData?.pagination?.totalPages ?? 1}
        onPageChange={setPage}
        totalItems={statusData?.pagination?.totalDocs ?? 0}
        rowsPerPage={10}
        isLoading={isLoading}
        defaultSortDescriptor={{
          column: "name",
          direction: "ascending",
        }}
      />
      <DeleteModal
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onClose={() => {
          setIsDeleteOpen(false);
          setSelectedStatus(null);
        }}
        deleteHandler={handleDelete}
        isPending={isDeleting}
        deleteMessage={`Are you sure you want to delete status "${selectedStatus?.name}"?`}
      />
    </>
  );
}

export default StatusTable;