import { useState } from "react";
import DeleteModal from "@rofodio/ui/del-modal";
import { UniTable } from "@rofodio/ui/uni-table";
import { Button } from "@heroui/button";
import { Pencil, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { type Milestone } from "@/types/milestone.type";
import { useDeleteMilestone, useMilestones } from "@/lib/actions/milestones.actions";
import toast from "react-hot-toast";
import { showErrorToast } from "@rofodio/ui/show-error-toast";

function MilestonesTable() {
  const [page, setPage] = useState(1);
  const navigate = useNavigate();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(null);

  const { data: milestonesData, isPending: isLoading } = useMilestones({
    page,
    limit: 10,
  });

  const { deleteMilestone, isPending: isDeleting } = useDeleteMilestone({
    id: selectedMilestone?._id ?? "",
  });

  const handleDelete = async () => {
    if (!selectedMilestone) return;

    try {
      await deleteMilestone({});
      toast.success("Milestone deleted successfully");
      setIsDeleteOpen(false);
      setSelectedMilestone(null);
    } catch (error) {
      console.error("Error deleting milestone:", error);
      showErrorToast("Failed to delete milestone");
    }
  };

  const tableColumns = [
    { key: "name", label: "Title", sortable: true },
    { key: "description", label: "Description", sortable: true },
    {
      key: "createdAt",
      label: "Created At",
      sortable: true,
      render: (item: Milestone) => (item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "-"),
    },
    {
      key: "actions",
      label: "Action",
      render: (item: Milestone) => (
        <div className="flex gap-2">
          <Button onPress={() => navigate(`milestones/${item._id}`)} isIconOnly size="sm" variant="light">
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            isIconOnly
            size="sm"
            variant="light"
            color="danger"
            onPress={() => {
              setSelectedMilestone(item);
              setIsDeleteOpen(true);
            }}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  const tableData =
    milestonesData?.data.map((milestone) => ({
      ...milestone,
      id: milestone._id, // For UniTable compatibility
    })) ?? [];
  // console.log({ milestonesData });
  return (
    <>
      <UniTable
        data={tableData}
        columns={tableColumns}
        page={page}
        totalPages={milestonesData?.pagination?.totalPages ?? 1}
        onPageChange={setPage}
        totalItems={milestonesData?.pagination?.totalDocs ?? 0}
        rowsPerPage={10}
        isLoading={isLoading}
        defaultSortDescriptor={{
          column: "createdAt",
          direction: "descending",
        }}
      />
      <DeleteModal
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onClose={() => {
          setIsDeleteOpen(false);
          setSelectedMilestone(null);
        }}
        deleteHandler={handleDelete}
        isPending={isDeleting}
        deleteMessage={`Are you sure you want to delete milestone "${selectedMilestone?.name}"?`}
      />
    </>
  );
}

export default MilestonesTable;