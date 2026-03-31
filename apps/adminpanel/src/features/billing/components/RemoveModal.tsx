import React, { useState } from 'react';
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, Checkbox } from '@heroui/react';
import { X } from 'lucide-react';

interface RemoveModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onClose: () => void;
  billingNumber: string;
  onRemove: () => void;
  onCancel: () => void;
  isLoading?: boolean;
}

const RemoveModal: React.FC<RemoveModalProps> = ({ isOpen, onOpenChange, onClose, billingNumber, onRemove, onCancel, isLoading = false }) => {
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
          <ModalHeader className="flex justify-between items-center gap-1">
            <div className="flex items-center gap-2">
              <span className="text-lg font-semibold">Remove this billing record?</span>
            </div>

            <Button
              isIconOnly
              variant="light"
              onPress={handleClose}
              size="sm"
              className="text-gray-500 hover:text-gray-700 dark:text-gray-200 dark:hover:text-gray-50 border-1 dark:border-gray-600 rounded-full !min-w-1 w-6 h-6">
              <X size={15} />
            </Button>
          </ModalHeader>

          <ModalBody className="space-y-4">
            <div>
              <p className="text-gray-700 dark:text-gray-300 mb-2">
                Are you sure you want to remove <span className="font-medium">Billing No. #{billingNumber}</span>?
              </p>

              <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">This action will permanently delete this billing record</p>

              <div className="flex items-start gap-3 bg-transparent">
                <Checkbox
                  isSelected={isUnderstood}
                  onValueChange={setIsUnderstood}
                  color="danger"
                  size="sm"
                  classNames={{
                    base: 'inline-flex max-w-md w-full bg-content1 m-0 bg-transparent',
                    label: 'text-small',
                  }}>
                  <span className="text-sm text-gray-600 dark:text-gray-400">I understand this action cannot be undone</span>
                </Checkbox>
              </div>
            </div>
          </ModalBody>

          <ModalFooter className="gap-3">
            <Button
              onPress={onCancel}
              isLoading={isLoading}
              className="flex-1 bg-white dark:bg-gray-700 dark:hover:bg-gray-900 border-2 border-gray-600 hover:bg-gray-100 disabled:bg-gray-300">
              Cancel
            </Button>
            <Button onPress={onRemove} isDisabled={!isUnderstood || isLoading} isLoading={isLoading} color="danger" className="flex-1">
              Remove
            </Button>
          </ModalFooter>
        </>
      </ModalContent>
    </Modal>
  );
};

export default RemoveModal;
