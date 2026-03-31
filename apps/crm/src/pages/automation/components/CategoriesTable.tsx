import { useState } from "react";
import DeleteModal from "@rofodio/ui/del-modal";
import { UniTable } from "@rofodio/ui/uni-table";
import { Button } from "@heroui/button";
import { Pencil, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { type Category } from "@/types/categories.types";
import { useCategories, useDeleteCategory } from "@/lib/actions/categories.actions";
import toast from "react-hot-toast";
import { mainPath } from "@/types/constants";
import { showErrorToast } from "@rofodio/ui/show-error-toast";

function CategoriesTable() {
  const [page, setPage] = useState(1);
  const navigate = useNavigate();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);

  const { data: categoriesData, isPending: isLoading } = useCategories({
    page,
    limit: 10,
  });

  const { deleteCategory, isPending: isDeleting } = useDeleteCategory({
    id: selectedCategory?._id ?? "",
  });

  const handleDelete = async () => {
    if (!selectedCategory) return;

    try {
      await deleteCategory({});
      toast.success("Category deleted successfully");
      setIsDeleteOpen(false);
      setSelectedCategory(null);
    } catch (error) {
      console.error("Error deleting category:", error);
      showErrorToast("Failed to delete category");
    }
  };

  const tableColumns = [
    { key: "name", label: "Name", sortable: true },
    { key: "description", label: "Description", sortable: true },
    {
      key: "createdAt",
      label: "Created At",
      sortable: true,
      render: (item: Category) => (item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "-"),
    },
    {
      key: "actions",
      label: "Action",
      render: (item: Category) => (
        <div className="flex gap-2">
          <Button
            onPress={() => navigate(`${mainPath}/automation/categories/${item._id}`)}
            isIconOnly
            size="sm"
            variant="light">
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            isIconOnly
            size="sm"
            variant="light"
            color="danger"
            onPress={() => {
              setSelectedCategory(item);
              setIsDeleteOpen(true);
            }}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  const tableData =
    categoriesData?.data.map((category) => ({
      ...category,
      id: category?._id, // For UniTable compatibility
    })) ?? [];

  return (
    <>
      <UniTable
        data={tableData}
        columns={tableColumns}
        page={page}
        totalPages={categoriesData?.pagination?.totalPages ?? 1}
        onPageChange={setPage}
        totalItems={categoriesData?.pagination?.totalDocs ?? 0}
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
          setSelectedCategory(null);
        }}
        deleteHandler={handleDelete}
        isPending={isDeleting}
        deleteMessage={`Are you sure you want to delete category "${selectedCategory?.name}"?`}
      />
    </>
  );
}

export default CategoriesTable;