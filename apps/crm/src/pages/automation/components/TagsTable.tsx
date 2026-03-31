import { useState } from "react";
import DeleteModal from "@rofodio/ui/del-modal";
import { UniTable } from "@rofodio/ui/uni-table";
import { Button } from "@heroui/button";
import { Pencil, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { type Tag } from "@/types/tags.types";
import { useDeleteTag, useTags } from "@/lib/actions/tags.actions";
import toast from "react-hot-toast";
import { Icon } from "@/utils/iconUtils";
import { mainPath } from "@/types/constants";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
const rowsPerPage = 5;

function TagsTable() {
  const [page, setPage] = useState(1);
  const navigate = useNavigate();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedTag, setSelectedTag] = useState<Tag | null>(null);

  const { data: tagsData, isPending: isLoading } = useTags({
    page,
    limit: rowsPerPage,
  });
  const { deleteTag, isPending: isDeleting } = useDeleteTag({
    id: selectedTag?._id ?? "",
  });

  const handleDelete = async () => {
    if (!selectedTag) return;

    try {
      await deleteTag({});
      toast.success("Tag deleted successfully");
      setIsDeleteOpen(false);
      setSelectedTag(null);
    } catch (error) {
      console.error("Error deleting tag:", error);
      showErrorToast("Failed to delete tag");
    }
  };

  const tableColumns = [
    { key: "name", label: "Name", sortable: true },
    {
      key: "preview",
      label: "Preview",
      render: (tag: Tag) => (
        <div
          key={tag.name}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-sm"
          style={{
            backgroundColor: tag.bgColor,
            color: tag.color,
          }}
        >
          {tag.icon && <Icon name={tag.icon} />}
          {tag.name}
        </div>
      ),
    },
    {
      key: "category",
      label: "Category",
      sortable: true,
      render: (item: Tag) => {
        return item?.category?.name || "-";
        // return (
        //   <div
        //     className="px-2 py-1 w-fit rounded-full text-sm"
        //     style={{
        //       backgroundColor: item.bgColor,
        //       color: item.color,
        //     }}
        //   >
        //     {item.category.name}
        //   </div>
        // );
      },
    },
    {
      key: "createdAt",
      label: "Created At",
      sortable: true,
      render: (item: Tag) =>
        item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "-",
    },
    {
      key: "actions",
      label: "Action",
      render: (item: Tag) => (
        <div className="flex gap-2">
          <Button
            onPress={() =>
              navigate(`${mainPath}/automation/tags/${item._id}`)
            }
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
              setSelectedTag(item);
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
    tagsData?.data.map((tag) => ({
      ...tag,
      id: tag._id, // For UniTable compatibility
    })) ?? [];

  return (
    <>
      <UniTable
        data={tableData}
        columns={tableColumns}
        page={page}
        totalPages={tagsData?.pagination?.totalPages ?? 1}
        onPageChange={setPage}
        totalItems={tagsData?.pagination?.totalDocs ?? 0}
        rowsPerPage={rowsPerPage}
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
          setSelectedTag(null);
        }}
        deleteHandler={handleDelete}
        isPending={isDeleting}
        deleteMessage={`Are you sure you want to delete tag "${selectedTag?.name}"?`}
      />
    </>
  );
}

export default TagsTable;