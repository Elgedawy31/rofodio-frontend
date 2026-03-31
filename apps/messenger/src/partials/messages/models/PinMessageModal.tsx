import { Modal, ModalContent, ModalBody, Button } from "@heroui/react";

interface PinMessageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPin: (duration: number) => void;
}

export default function PinMessageModal({
  isOpen,
  onClose,
  onPin,
}: PinMessageModalProps) {
  const durations = [
    { label: "24 Hours", value: 24 * 60 * 60 }, // 24 hours in milliseconds
    { label: "7 Days", value: 7 * 24 * 60 * 60 }, // 7 days in milliseconds
    { label: "1 Month", value: 30 * 24 * 60 * 60 }, // 30 days in milliseconds
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="dark:bg-gray-800">
      <ModalContent>
        <ModalBody className="gap-4 p-4">
          <h3 className="text-lg font-semibold mb-2">Pin Message For</h3>
          <div className="flex flex-col gap-2">
            {durations.map((duration) => (
              <Button
                key={duration.value}
                className="w-full bg-primary-500 text-white hover:bg-primary-600"
                onClick={() => {
                  onPin(duration.value);
                  onClose();
                }}
              >
                {duration.label}
              </Button>
            ))}
          </div>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
