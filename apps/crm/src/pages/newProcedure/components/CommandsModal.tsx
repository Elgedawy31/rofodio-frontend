import { Modal, ModalContent, ModalHeader, ModalBody, Button, ScrollShadow } from "@heroui/react";
import { type CommandType, COMMAND_CONFIGS } from "@/pages/automation/tabs/procedures/types/commands";

interface CommandsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (command: CommandType) => void;
}

export default function CommandsModal({ isOpen, onClose, onSelect }: CommandsModalProps) {
  const commandTypes = Object.entries(COMMAND_CONFIGS);

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="2xl">
      <ModalContent>
        <ModalHeader>Add Action</ModalHeader>
        <ModalBody className="pb-6">
          <ScrollShadow className="max-h-[60vh]">
            <div className="grid grid-cols-2 gap-4">
              {commandTypes.map(([type, config]) => (
                <Button
                  key={type}
                  variant="flat"
                  color="default"
                  className="h-auto p-4 flex-col items-start normal-case"
                  onPress={() => {
                    onSelect(type as CommandType);
                    onClose();
                  }}>
                  <div className="font-semibold">{config.label}</div>
                  <div className="text-sm text-default-500 text-left">{config.description}</div>
                </Button>
              ))}
            </div>
          </ScrollShadow>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
