import React, { useState } from 'react';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from "@heroui/react";
import { X } from 'lucide-react';
import UniButton from '../UniButton';

type StepStyle = {
  icon: string;
  bgColor: string;
  color: string;
};

type Step = {
  label: string;
  optional?: boolean;
  style: StepStyle;
  flagToAdd?: string;
  flagToRemove?: string;
  tagToAdd?: string;
  tagToRemove?: string;
  completed?: boolean;
};

type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';

interface UniModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: ((step: Step) => void) | (() => void) | (() => Promise<void>) | ((data: any) => void) | ((data: any) => Promise<void>);
  title: string;
  initialStep?: Step;
  size?: ModalSize;
  hideCloseButton?: boolean;
  hideFooter?: boolean;
  saveButtonText?: string;
  cancelButtonText?: string;
  cancelButtonIcon?: React.ReactNode;
  isLoading?: boolean;
  haveWidth?: boolean;
  children?: React.ReactNode;
  className?: string;
  forDelete?: boolean;
}

const defaultStep: Step = {
  label: '',
  optional: false,
  style: {
    icon: 'FaCheckDouble',
    bgColor: '#000000',
    color: '#ffffff',
  },
};

const UniModal: React.FC<UniModalProps> = ({
  isOpen,
  onClose,
  onSave,
  title,
  initialStep = defaultStep,
  size = 'md',
  hideCloseButton = false,
  hideFooter = false,
  saveButtonText = 'Save',
  cancelButtonText = 'No',
  cancelButtonIcon,
  isLoading = false,
  haveWidth = false,
  className,
  children,
  forDelete = false
}) => {
  const [step, setStep] = useState<Step>(initialStep);

  const handleSave = () => {
    if (onSave) {
      try {
        if (onSave.length > 0) {
          (onSave as (data: any) => void)(step);
        } else {
          (onSave as () => void)();
        }
      } catch (error) {
        console.error("Error in handleSave:", error);
      }
    }
  };

  const handleClose = () => {
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size={size}
      placement="center"
      classNames={{
        backdrop: "bg-black/50 backdrop-blur-sm animate-fadeIn",
        base: `rounded-lg bg-white dark:bg-gray-800 max-h-[81vh] ${haveWidth ? 'lg:min-w-[800px] w-full' : ''} ${className || ''}`,
        header: "border-b border-borderColor dark:border-[#4b5563] px-6 py-4 bg-white dark:bg-gray-800",
        body: "px-6 py-4 overflow-y-auto bg-white dark:bg-gray-800",
        footer: "px-6 py-4 bg-white dark:bg-gray-800",
        closeButton: "hidden border-1 border-transparent hover:border-borderColor dark:hover:border-[#4b5563] text-default-500 dark:text-gray-200",
      }}
    >
      <ModalContent>
        {/* Header */}
        <ModalHeader className="flex justify-between items-center gap-1">
          <div className="flex items-center gap-2">
            <span className="text-lg font-semibold text-hoverText text-default-400 dark:text-gray-200">{title}</span>
          </div>
          {!hideCloseButton && (
            <UniButton
              text={<X size={15} className='text-hoverText text-default-500 dark:text-gray-200' />}
              onClick={handleClose}
              className="!p-0 !bg-transparent text-mainText dark:text-gray-200 hover:text-hoverText dark:hover:text-gray-200 border-2 border-borderColor dark:border-[#4b5563] flex items-center justify-center rounded-full min-w-[24px] w-6 h-6"
            />
          )}
        </ModalHeader>

        {/* Body */}
        <ModalBody>
          <div className="flex flex-col gap-4 ">
            {children}
          </div>
        </ModalBody>

        {/* Footer */}
        {!hideFooter && (
          <ModalFooter>
            <UniButton
              text={cancelButtonText}
              onClick={handleClose}
              className="w-full !bg-transparent border-1 border-borderColor dark:border-800 text-mainText dark:text-[#e5e7eb] font-medium hover:text-hoverText dark:hover:text-gray-100"
            />
            <UniButton
              text={saveButtonText}
              onClick={handleSave}
              loading={isLoading}
              disabled={isLoading}
              className={`w-full text-white font-medium ${forDelete ? 'bg-red-500' : ''} dark:bg-primary-800 hover:bg-primary-800 dark:hover:bg-primary-800 dark:border-[#4b5563] ${forDelete ? 'hover:border-red-800' : 'hover:border-primary-800'} ${forDelete ? 'text-white' : 'text-mainText dark:text-gray-200'}`}
            />
          </ModalFooter>
        )}
      </ModalContent>
    </Modal>
  );
};

export default UniModal;