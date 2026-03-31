import React, { useState } from "react";
import {
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    Button,
} from "@heroui/react";
import { Plus, X, FileImage } from "lucide-react";

interface StepStyle {
    icon: string;
    bgColor: string;
    color: string;
}

interface Step {
    label: string;
    optional?: boolean;
    style: StepStyle;
    flagToAdd?: string;
    flagToRemove?: string;
    tagToAdd?: string;
    tagToRemove?: string;
    completed?: boolean;
}

interface AddModalProps {
    isOpen: boolean;
    onClose: () => void;
    onOpenChange?: (open: boolean) => void;
    onSave?: (step: Step) => void;
    title: string;
    initialStep?: Step;
    size?: "sm" | "md" | "lg" | "xl" | "2xl" | "full" | "3xl" | "4xl" | "5xl";
    hideCloseButton?: boolean;
    hideFooter?: boolean;
    saveButtonText?: string;
    cancelButtonText?: string;
    isLoading?: boolean;
    children?: React.ReactNode;
}

const defaultStep: Step = {
    label: "",
    optional: false,
    style: {
        icon: "FaCheckDouble",
        bgColor: "#000000",
        color: "#ffffff",
    },
};

const AddModal: React.FC<AddModalProps> = ({
    isOpen,
    onClose,
    onOpenChange,
    onSave,
    title,
    initialStep = defaultStep,
    size = "md",
    hideCloseButton = false,
    hideFooter = false,
    saveButtonText = "Save",
    cancelButtonText = "No",
    isLoading = false,
    children,
}) => {
    const [step, setStep] = useState<Step>(initialStep);

    const handleSave = () => {
        onSave?.(step);
    };
    const handleOpenChange = (open: boolean) => {
        // Check if any of these conditions exist, which indicate lightbox activity
        const isLightboxActive =
            document.body.classList.contains('lightbox-active') ||
            document.querySelector('.yarl__container') ||
            document.getElementById('lightbox-event-shield');

        if (!open && isLightboxActive) {
            // Don't allow modal to close while lightbox is active
            console.log("Preventing modal close due to active lightbox");
            return;
        }

        if (onOpenChange) {
            onOpenChange(open);
        } else if (!open) {
            onClose();
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            onOpenChange={handleOpenChange}
            size={size}
            placement="center"
            backdrop="opaque"
            // isDismissable={false}
            classNames={{
                base: "bg-white rounded-lg shadow-lg dark:bg-gray-800 max-h-[81vh] overflow-y-visible",
                header: "border-b border-gray-200 dark:border-gray-700 px-6 py-4",
                body: "px-6 py-4 overflow-y-auto",
                footer: "px-6 py-4",
                closeButton: "hidden",
            }}
            className={`${isOpen && "modal-add"}`}
        >
            <ModalContent>
                {/* Header */}
                <ModalHeader className="flex justify-between items-center gap-1">
                    <div className="flex items-center gap-2">
                        <Plus size={18} className="border-2 border-gray-500 rounded-md" />
                        <span className="text-lg font-semibold">{title}</span>
                    </div>
                    {!hideCloseButton && (
                        <Button
                            isIconOnly
                            variant="light"
                            onPress={onClose}
                            size="sm"
                            className="text-gray-500 hover:text-gray-700 dark:text-gray-200 dark:hover:text-gray-50 border-2 border-gray-800 dark:border-gray-50 rounded-full !min-w-1 w-6 h-6"
                        >
                            <X size={15} />
                        </Button>
                    )}
                </ModalHeader>

                {/* Body */}
                <ModalBody>
                    <div className="flex flex-col gap-4">{children}</div>
                </ModalBody>

                {/* Footer */}
                {!hideFooter && (
                    <ModalFooter>
                        <Button variant="bordered" onPress={onClose} className="w-full">
                            {cancelButtonText}
                        </Button>
                        <Button
                            color="primary"
                            onPress={handleSave}
                            isLoading={isLoading}
                            className="w-full"
                        >
                            {saveButtonText}
                        </Button>
                    </ModalFooter>
                )}
            </ModalContent>
        </Modal>
    );
};

export default AddModal;
