import UniColorInput from "@rofodio/ui/uni-color-input";
import UniIconInput from "@rofodio/ui/uni-icon-input";
import UniTextInput from "@rofodio/ui/uni-text-input"
import { type TagInput } from "@/types/tags.types";
import { tagSchema } from "@/lib/schemas/tag.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@heroui/button";
import { useForm, Controller } from "react-hook-form";
import { useCategories } from "@/lib/actions/categories.actions";
import { useProcedures } from "@/lib/actions/procedures.actions";

interface TagFormProps {
  onSave: (data: TagInput) => void;
  values?: TagInput;
  isPending?: boolean;
}

function TagForm({ onSave, values, isPending }: TagFormProps) {
  const { data: categoriesData } = useCategories({});
  const categories = categoriesData?.data
    ? categoriesData.data?.map((category) => ({
      label: category?.name,
      value: category?._id,
    }))
    : [];

  const { data: proceduresData, isPending: isLoading } = useProcedures({
    page: 1,
    limit: 100,
  });
  const procedureOptions =
    proceduresData &&
    proceduresData?.data.length > 0 &&
    proceduresData.data.map((pro) => ({
      label: pro.name,
      value: pro._id,
    }));


  const form = useForm<TagInput>({
    resolver: zodResolver(tagSchema),
    mode: "all",
    defaultValues: {
      name: values?.name || "",
      description: values?.description || "",
      category: values?.category || "",
      bgColor: values?.bgColor || "#000000",
      color: values?.color || "#ffffff",
      icon: values?.icon || "FaCheckDouble",
      procedure: values?.procedure || null,
      removeProcedure: values?.removeProcedure || null,
    },
  });

  const handleSubmit = (data: TagInput) => {
    onSave(data);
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
        <div className="grid grid-cols-2 gap-6">
          {/* Name Field */}
          <div className="col-span-1">
            <UniTextInput
              type="text"
              label="Name"
              placeholder="Tag name"
              isRequired
              isInvalid={!!form.formState.errors.name}
              errorMessage={form.formState.errors.name?.message}
              {...form.register("name")}
            />
          </div>

          {/* Category Field */}
          <div className="col-span-1">
            <Controller
              name="category"
              control={form.control}
              render={({ field }) => (
                <UniTextInput
                  type="select"
                  label="Category"
                  // placeholder={!field.value ? "Category is deleted or not found" : "Select category"}
                  isRequired
                  isInvalid={!!form.formState.errors.category}
                  errorMessage={form.formState.errors.category?.message}
                  options={categories}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  disallowEmptySelection
                // isDisabled={!field.value}
                />
              )}
            />
          </div>
        </div>

        {/* Description Field */}
        <div>
          <UniTextInput
            type="textarea"
            label="Description"
            placeholder="Tag Description"
            isInvalid={!!form.formState.errors.description}
            errorMessage={form.formState.errors.description?.message}
            minRows={3}
            {...form.register("description")}
          />
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="col-span-1">
            <Controller
              name="procedure"
              control={form.control}
              render={({ field }) => (
                <UniTextInput
                  type="select"
                  label="Start Procedure"
                  placeholder="Select start procedure"
                  isInvalid={!!form.formState.errors.procedure}
                  errorMessage={form.formState.errors.procedure?.message}
                  options={procedureOptions || []}
                  value={field.value || ""}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
          </div>
          <div className="col-span-1">
            <Controller
              name="removeProcedure"
              control={form.control}
              render={({ field }) => (
                <UniTextInput
                  type="select"
                  label="End Procedure"
                  placeholder="Select end procedure"
                  isInvalid={!!form.formState.errors.removeProcedure}
                  errorMessage={form.formState.errors.removeProcedure?.message}
                  options={procedureOptions || []}
                  value={field.value || ""}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          {/* Background Color Field */}
          <div className="col-span-1">
            <Controller
              name="bgColor"
              control={form.control}
              render={({ field }) => (
                <UniColorInput
                  label="Background Color"
                  isRequired
                  isInvalid={!!form.formState.errors.bgColor}
                  errorMessage={form.formState.errors.bgColor?.message}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
          </div>

          {/* Font Color Field */}
          <div className="col-span-1">
            <Controller
              name="color"
              control={form.control}
              render={({ field }) => (
                <UniColorInput
                  label="Text Color"
                  isRequired
                  isInvalid={!!form.formState.errors.color}
                  errorMessage={form.formState.errors.color?.message}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
          </div>
        </div>

        {/* Icon Field */}
        <div>
          <Controller
            name="icon"
            control={form.control}
            render={({ field }) => (
              <UniIconInput
                label="Icon"
                isRequired
                isInvalid={!!form.formState.errors.icon}
                errorMessage={form.formState.errors.icon?.message}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 mt-8">
          <Button color="primary" type="submit" isLoading={isPending}>
            Save
          </Button>
        </div>
      </form>
    </div>
  );
}

export default TagForm;