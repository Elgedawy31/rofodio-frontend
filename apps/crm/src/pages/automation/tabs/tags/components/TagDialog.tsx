import React from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Input,
  Select,
  SelectItem,
} from "@heroui/react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Tag } from "@/types/tags.types";

const tagSchema = z.object({
  name: z.string().min(1, "Name is required"),
  categoryId: z.string().min(1, "Category is required"),
  color: z.string().optional(),
});

type TagFormData = z.infer<typeof tagSchema>;

interface TagDialogProps {
  tag?: Tag;
  categories: {
    id: string;
    name: string;
  }[];
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: TagFormData) => Promise<void>;
}

export default function TagDialog({ tag, categories, isOpen, onClose, onSubmit }: TagDialogProps) {
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<TagFormData>({
    resolver: zodResolver(tagSchema),
    defaultValues: {
      name: tag?.name || "",
      categoryId: tag?.category.id || "",
      color: tag?.color || "",
    },
  });

  const onSubmitHandler = async (data: TagFormData) => {
    await onSubmit(data);
    reset();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalContent>
        {(onClose) => (
          <form onSubmit={handleSubmit(onSubmitHandler)}>
            <ModalHeader className="flex flex-col gap-1">{tag ? "Edit Tag" : "Add Tag"}</ModalHeader>
            <ModalBody>
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <Input label="Name" {...field} errorMessage={errors.name?.message} isInvalid={!!errors.name} />
                )}
              />
              <Controller
                name="categoryId"
                control={control}
                render={({ field }) => (
                  <Select
                    label="Category"
                    {...field}
                    errorMessage={errors.categoryId?.message}
                    isInvalid={!!errors.categoryId}>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </Select>
                )}
              />
              <Controller
                name="color"
                control={control}
                render={({ field }) => (
                  <Input
                    label="Color"
                    type="color"
                    {...field}
                    errorMessage={errors.color?.message}
                    isInvalid={!!errors.color}
                  />
                )}
              />
            </ModalBody>
            <ModalFooter>
              <Button color="danger" variant="light" onPress={onClose}>
                Cancel
              </Button>
              <Button color="primary" type="submit">
                {tag ? "Update" : "Create"}
              </Button>
            </ModalFooter>
          </form>
        )}
      </ModalContent>
    </Modal>
  );
}
