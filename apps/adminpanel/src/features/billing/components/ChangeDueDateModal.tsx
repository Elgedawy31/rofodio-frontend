import React, { useState, useEffect } from 'react';
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, Input } from '@heroui/react';
import { X } from 'lucide-react';
import { formatDate } from '../utils/billingFormatDatesHelper';

interface ChangeDueDateModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onClose: () => void;
  dueDate: number | null;
  onConfirm: (newDate: number) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

const ChangeDueDateModal: React.FC<ChangeDueDateModalProps> = ({
  isOpen,
  onOpenChange,
  onClose,
  dueDate,
  onConfirm,
  onCancel,
  isLoading = false,
}) => {
  const [selectedDate, setSelectedDate] = useState('');

  useEffect(() => {
    const newDate = formatDate(dueDate) || '';
    setSelectedDate(newDate);
  }, [dueDate]);

  const handleClose = () => {
    setSelectedDate('');
    onClose();
  };

  const handleConfirm = () => {
    if (selectedDate) {
      const [year, month, day] = selectedDate.split('-').map(Number);
      const localDate = new Date(year, month - 1, day);
      const seconds = Math.floor(localDate.getTime() / 1000);
      onConfirm(seconds);
    }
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
            <span className="text-lg font-semibold">Change Due Date</span>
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
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Date</label>

              <Input
                type="date"
                value={selectedDate}
                onChange={e => setSelectedDate(e.target.value)}
                variant="bordered"
                classNames={{
                  base: 'w-full',
                  input: 'text-gray-600 dark:text-gray-300',
                  inputWrapper: 'border-gray-300 hover:border-gray-400 focus-within:border-blue-500 dark:border-gray-600 dark:hover:border-gray-500',
                }}
              />
            </div>
          </ModalBody>

          <ModalFooter className="gap-3">
            <Button
              onPress={onCancel}
              isDisabled={isLoading}
              className="flex-1 bg-white border-2 border-gray-600 hover:bg-gray-100 disabled:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-900">
              Cancel
            </Button>
            <Button
              onPress={handleConfirm}
              isDisabled={!selectedDate || isLoading}
              isLoading={isLoading}
              className="flex-1 bg-purple-900 text-white hover:bg-purple-800 disabled:bg-gray-300 dark:bg-purple-800 dark:hover:bg-purple-700">
              Change
            </Button>
          </ModalFooter>
        </>
      </ModalContent>
    </Modal>
  );
};

export default ChangeDueDateModal;
