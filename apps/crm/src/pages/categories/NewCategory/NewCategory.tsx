import Container from "@rofodio/ui/container";
import AutomationHeader from "@/components/client/AutomationHeader/AutomationHeader";
import { type CategoryFormData } from "@/lib/schemas/category.schema";
import CategoryForm from "../CategoryDetails/CategoryForm";
import { useCreateCategory } from "@/lib/actions/categories.actions";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import CardContainer from "@rofodio/ui/card-container";
import { mainPath } from "@/types/constants";
import { showErrorToast } from "@rofodio/ui/show-error-toast";

export function NewCategory() {
  const { createCategory, isPending } = useCreateCategory();
  const navigate = useNavigate();

  const onSave = async (data: CategoryFormData) => {
    try {
      await createCategory(data);
      toast.success("Category created successfully");
      navigate(`${mainPath}/automation?activeTab=categories`)

    } catch (error) {
      console.error("Error creating Category:", error);
      showErrorToast("Failed to create Category");
    }
  };

  return (
    <Container>
      <CardContainer>
        {/* Header */}
        <AutomationHeader title="Create New Category" />
        <div className="w-full  rounded-lg py-6">
          <CategoryForm
            loading={isPending}
            onSave={onSave}
            values={{
              name: "",
              description: "",
            }}
          />
        </div>
      </CardContainer>
    </Container>
  );
}

export default NewCategory;