import UniTextInput from "@rofodio/ui/uni-text-input"
import {
  CategoryScheme,
  type CategoryFormData,
} from "@/lib/schemas/category.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@heroui/button";
import { useForm } from "react-hook-form";

function CategoryForm({
  onSave,
  values,
  loading,
}: {
  onSave: (data: CategoryFormData) => void;
  values?: CategoryFormData;
  loading?: boolean;
}) {
  const form = useForm<CategoryFormData>({
    resolver: zodResolver(CategoryScheme),
    mode: "all", // Validate on change and blur
    reValidateMode: "onChange", // Re-validate on every change after first validation
    defaultValues: {
      name: values?.name || "",
      description: values?.description || "",
    },
  });

  const handleSubmit = (data: CategoryFormData) => {
    onSave?.(data);
  };

  const handleError = (errors: any) => {
    console.error("Form Errors:", errors);
  };

  return (
    <div>
      <form
        onSubmit={form.handleSubmit(handleSubmit, handleError)}
        className="space-y-6"
      >
        {/* Name Field */}
        <div>
          <UniTextInput
            labelPlacement="outside"
            type="text"
            label="Name"
            placeholder="Category name"
            isRequired
            isInvalid={!!form.formState.errors.name}
            errorMessage={form.formState.errors.name?.message}
            {...form.register("name")}
          />
        </div>
        <div>
          <UniTextInput
            labelPlacement="outside"
            type="textarea"
            label="Description"
            placeholder="Category Description"
            isInvalid={!!form.formState.errors.description}
            errorMessage={form.formState.errors.description?.message}
            minRows={6}
            {...form.register("description")}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 mt-8">
          <Button color="primary" type="submit" isLoading={loading}>
            Save
          </Button>
        </div>
      </form>
    </div>
  );
}

export default CategoryForm;