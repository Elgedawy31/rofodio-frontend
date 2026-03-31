import React from "react";
import {
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    Button,
} from "@heroui/react";
import { KanbanTemplate } from "@/types/kanbanTemplate.type";

interface ConfirmationModalsProps {
    template: KanbanTemplate;
    isDeleteOpen: boolean;
    isDuplicateOpen: boolean;
    isDeleting: boolean;
    isDuplicating: boolean;
    onDeleteClose: () => void;
    onDuplicateClose: () => void;
    onDelete: () => void;
    onDuplicate: () => void;
}

const ConfirmationModals: React.FC<ConfirmationModalsProps> = ({
    template,
    isDeleteOpen,
    isDuplicateOpen,
    isDeleting,
    isDuplicating,
    onDeleteClose,
    onDuplicateClose,
    onDelete,
    onDuplicate,
}) => {
    return (
        <>
            {/* Delete Confirmation Modal */}
            <Modal isOpen={isDeleteOpen} onClose={onDeleteClose} size="md">
                <ModalContent>
                    <ModalHeader className="flex flex-col gap-1">
                        Delete Template
                    </ModalHeader>
                    <ModalBody>
                        <p>
                            Are you sure you want to delete "{template.title}"? This action cannot be undone.
                        </p>
                    </ModalBody>
                    <ModalFooter>
                        <Button variant="light" onPress={onDeleteClose}>
                            Cancel
                        </Button>
                        <Button
                            color="danger"
                            onPress={onDelete}
                            isLoading={isDeleting}
                        >
                            Delete
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>

            {/* Duplicate Confirmation Modal */}
            <Modal isOpen={isDuplicateOpen} onClose={onDuplicateClose} size="md">
                <ModalContent>
                    <ModalHeader className="flex flex-col gap-1">
                        Duplicate Template
                    </ModalHeader>
                    <ModalBody>
                        <p>
                            Create a copy of "{template.title}"? The duplicated template will be named "{template.title} (Copy)".
                        </p>
                    </ModalBody>
                    <ModalFooter>
                        <Button variant="light" onPress={onDuplicateClose}>
                            Cancel
                        </Button>
                        <Button
                            color="primary"
                            onPress={onDuplicate}
                            isLoading={isDuplicating}
                        >
                            Duplicate
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>
        </>
    );
};

export default ConfirmationModals;
