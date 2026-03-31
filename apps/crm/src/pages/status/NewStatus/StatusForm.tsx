import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@heroui/react";
import UniTextInput from "@rofodio/ui/uni-text-input"
import UniIconInput from "@rofodio/ui/uni-icon-input";
import UniColorInput from "@rofodio/ui/uni-color-input";
import { statusSchema, type StatusFormData } from "@/lib/schemas/status.schema";
import { useCategories } from "@/lib/actions/categories.actions";

interface StatusFormProps {
  onSave: (data: StatusFormData) => void;
  isPending?: boolean;
  initialValues?: StatusFormData;
}

export function StatusForm({
  onSave,
  isPending,
  initialValues,
}: StatusFormProps) {
  const form = useForm<StatusFormData>({
    resolver: zodResolver(statusSchema),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: initialValues ?? {
      name: "",
      category: "",
      bgColor: "#000000",
      color: "#000000",
      icon: "",
    },
  });
  const { data: categoriesData } = useCategories({});

  const categoryOptions =
    categoriesData &&
    categoriesData?.data?.length > 0 &&
    categoriesData.data.map((category) => ({
      label: category?.name,
      value: category?._id,
    }));

  return (
    <form onSubmit={form.handleSubmit(onSave)} className="space-y-6">
      <div className="grid grid-cols-2 gap-6">
        {/* Name Field */}
        <div className="col-span-1">
          <UniTextInput
            type="text"
            label="Name"
            labelPlacement="outside"
            placeholder="Status name"
            isRequired
            isInvalid={!!form.formState.errors.name}
            errorMessage={form.formState.errors.name?.message}
            {...form.register("name")}
          />
        </div>

        {/* Category Field */}
        <div className="col-span-1">
          <Controller
            control={form.control}
            name="category"
            render={({ field }) => (
              <UniTextInput
                labelPlacement="outside"
                type="select"
                label="Category"
                placeholder="Select status category"
                // placeholder={!field.value ? "Category is deleted or not found" : "Select category"}
                isRequired
                isInvalid={!!form.formState.errors.category}
                errorMessage={form.formState.errors.category?.message}
                options={categoryOptions || []}
                multiple={false}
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

      <div className="grid grid-cols-2 gap-6">
        {/* Background Color Field */}
        <div className="col-span-1">
          <UniColorInput
            label="Background Color"
            isRequired
            isInvalid={!!form.formState.errors.bgColor}
            errorMessage={form.formState.errors.bgColor?.message}
            value={form.watch("bgColor")}
            {...form.register("bgColor")}
          />
        </div>

        {/* Font Color Field */}
        <div className="col-span-1">
          <UniColorInput
            label="Font Color"
            isRequired
            isInvalid={!!form.formState.errors.color}
            errorMessage={form.formState.errors.color?.message}
            value={form.watch("color")}
            {...form.register("color")}
          />
        </div>
      </div>

      {/* Icon Field */}
      <div>
        <UniIconInput
          label="Icon"
          isRequired
          isInvalid={!!form.formState.errors.icon}
          errorMessage={form.formState.errors.icon?.message}
          value={form.watch("icon")}
          onChange={(e) => form.setValue("icon", e.target.value)}
        />
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-3 mt-8">
        <Button color="primary" type="submit" isLoading={isPending}>
          Save
        </Button>
      </div>
    </form>
  );
}

export default StatusForm;
