import React, { useState } from 'react';
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, Checkbox } from '@heroui/react';
import { X } from 'lucide-react';

interface SuspendWorkspaceModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onClose: () => void;
  billingNumber: string;
  onSuspend: () => void;
  onRoute: () => void;
  isLoading?: boolean;
}

const SuspendWorkspaceModal: React.FC<SuspendWorkspaceModalProps> = ({
  isOpen,
  onOpenChange,
  onClose,
  billingNumber,
  onSuspend,
  onRoute,
  isLoading = false,
}) => {
  const [isUnderstood, setIsUnderstood] = useState(false);

  const handleClose = () => {
    setIsUnderstood(false);
    onClose();
  };

  return (
    <Modal
      backdrop="opaque"
      isOpen={isOpen}
      onClose={handleClose}
      onOpenChange={onOpenChange}
      classNames={{
        base: 'bg-white rounded-lg shadow-lg dark:bg-gray-800 w-[500px] max-w-[90vw]',
        header: 'border-b border-gray-200 dark:border-gray-700 px-6 py-4 dark:text-gray-200',
        body: 'px-6 py-4',
        footer: 'px-6 py-4',
        closeButton: 'hidden',
      }}>
      <ModalContent>
        <>
          {/* Header */}
          <ModalHeader className="flex justify-between items-center gap-1">
            <div className="flex items-center gap-2">
              <span className="text-lg  font-semibold">Suspend this workspace ?</span>
            </div>

            <Button
              isIconOnly
              variant="light"
              onPress={handleClose}
              size="sm"
              className="text-gray-500 hover:text-gray-700 dark:text-gray-200 dark:hover:text-gray-50 border-1 dark:border-gray-600  rounded-full !min-w-1 w-6 h-6">
              <X size={15} />
            </Button>
          </ModalHeader>

          <ModalBody className="space-y-4">
            <div>
              <p className="text-gray-700 dark:text-gray-300 mb-2">
                Are you are sure to suspend <span className="font-medium">Billing No. #{billingNumber}</span>
              </p>

              <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">By suspending this workspace you can't</p>

              {/* Checkbox */}
              <div className="flex items-start gap-3 bg-transparent">
                <Checkbox
                  isSelected={isUnderstood}
                  onValueChange={setIsUnderstood}
                  color="warning"
                  size="sm"
                  classNames={{
                    base: 'inline-flex max-w-md w-full bg-content1 m-0 bg-transparent',
                    label: 'text-small',
                  }}>
                  <span className="text-sm text-gray-600 dark:text-gray-400">I understand this action cannot be undo</span>
                </Checkbox>
              </div>
            </div>
          </ModalBody>

          <ModalFooter className="gap-3">
            <Button
              onPress={onRoute}
              // isDisabled={!isUnderstood || isLoading}
              isLoading={isLoading}
              className="flex-1 bg-indigo-900 text-white hover:bg-indigo-800 disabled:bg-gray-300">
              Workspace
            </Button>
            <Button onPress={onSuspend} isDisabled={!isUnderstood || isLoading} isLoading={isLoading} color="danger" className="flex-1">
              Suspend
            </Button>
          </ModalFooter>
        </>
      </ModalContent>
    </Modal>
  );
};

export default SuspendWorkspaceModal;
