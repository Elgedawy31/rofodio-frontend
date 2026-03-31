import Container from "@rofodio/ui/container";
import AutomationHeader from "@/components/client/AutomationHeader/AutomationHeader";
import { type CategoryFormData } from "@/lib/schemas/category.schema";
import CategoryForm from "./CategoryForm";
import { useNavigate, useParams } from "react-router-dom";
import {
    useCategory,
    useUpdateCategory,
} from "@/lib/actions/categories.actions";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import toast from "react-hot-toast";
import CardContainer from "@rofodio/ui/card-container";
import { mainPath } from "@/types/constants";
import { showErrorToast } from "@rofodio/ui/show-error-toast";

export function CategoryDetails() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    if (!id) {
        // navigate(`${mainPath}/contacts`)

        navigate(`${mainPath}/automation?activeTab=categories`);
        return null;
    }

    const { data: categoryData, isPending: isLoading } = useCategory(id);
    const { updateCategory, isPending: isUpdating } = useUpdateCategory(id);

    const handleSave = async (data: CategoryFormData) => {
        try {
            await updateCategory(data);
            toast.success("Category updated successfully");
            navigate(`${mainPath}/automation?activeTab=categories`);
        } catch (error) {
            console.error("Error updating category:", error);
            showErrorToast("Failed to update category");
        }
    };

    if (isLoading) {
        return (
            <Container>
                <div className="flex items-center justify-center h-[400px]">
                    <LoadingSpinner notScreenSize={true} />
                </div>
            </Container>
        );
    }

    if (!categoryData) {
        return (
            <Container>
                <div className="flex items-center justify-center h-[400px]">
                    <p className="text-lg text-gray-500">Category not found</p>
                </div>
            </Container>
        );
    }

    return (
        <Container>
            <CardContainer>
                <AutomationHeader title="Category Details" />
                <div className="w-full rounded-lg py-6">
                    <CategoryForm
                        onSave={handleSave}
                        loading={isUpdating}
                        values={{
                            name: categoryData?.data?.name,
                            description: categoryData?.data?.description || "",
                        }}
                    />
                </div>
            </CardContainer>
        </Container>
    );
}

export default CategoryDetails;