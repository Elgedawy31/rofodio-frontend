// @ts-ignore - React is needed for JSX but appears unused due to new JSX transform
import React from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
} from "@heroui/react";
import { Trash, X } from "lucide-react";

// Type assertion to fix React 19 compatibility issues
const ModalComponent = Modal as any;
const ModalHeaderComponent = ModalHeader as any;
const ModalBodyComponent = ModalBody as any;
const ModalFooterComponent = ModalFooter as any;
const ButtonComponent = Button as any;

type DeleteModalProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onClose: () => void;
  limit?: number;
  page?: number;
  deleteHandler: () => void;
  isPending: boolean;
  deleteMessage?: string;
  title?: string;
};

const DeleteModal = ({
  isOpen,
  onOpenChange,
  deleteHandler,
  onClose,
  isPending,
  deleteMessage = "Are you sure to delete?",
  title = "Item",
}: DeleteModalProps) => {

  return (
    <ModalComponent
      backdrop="opaque"
      isOpen={isOpen}
      onClose={onClose}
      onOpenChange={onOpenChange}
      classNames={{
        base: "bg-white rounded-lg shadow-lg dark:bg-gray-800",
        header: "border-b border-gray-200 dark:border-gray-700 px-6 py-4",
        body: "px-6 py-4",
        footer: "px-6 py-4",
        closeButton: "hidden",
      }}
    >
      <ModalContent>
        {() => (
          <>
            {/* Header */}
            <ModalHeaderComponent className="flex justify-between items-center gap-1">
              <div className="flex items-center gap-2">
                <Trash size={18} className="rounded-md" />
                <span className="text-lg font-semibold">Delete {title}</span>
              </div>

              <ButtonComponent
                isIconOnly
                variant="light"
                onPress={onClose}
                size="sm"
                className="text-gray-500 hover:text-gray-700 dark:text-gray-200 dark:hover:text-gray-50 border-2 border-gray-800 dark:border-gray-50 rounded-full !min-w-1 w-6 h-6"
              >
                <X size={15} />
              </ButtonComponent>
            </ModalHeaderComponent>
            <ModalBodyComponent>{deleteMessage}</ModalBodyComponent>
            <ModalFooterComponent>
              <ButtonComponent variant="bordered" onPress={onClose} className="w-full">
                Close
              </ButtonComponent>
              <ButtonComponent
                color="danger"
                onPress={deleteHandler}
                isLoading={isPending}
                className="w-full"
              >
                {isPending ? "Confirming..." : "Confirm"}
              </ButtonComponent>
            </ModalFooterComponent>
          </>
        )}
      </ModalContent>
    </ModalComponent>
  );
};

export default DeleteModal;
