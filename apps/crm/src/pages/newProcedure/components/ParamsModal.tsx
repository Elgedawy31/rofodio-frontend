import React from 'react';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Input,
} from "@heroui/react";
import { Search } from "lucide-react";

interface ParamsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (param: string) => void;
}

const params = [
  { id: 'contact.name', name: 'Contact Name' },
  { id: 'contact.email', name: 'Contact Email' },
  { id: 'contact.phone', name: 'Contact Phone' },
  { id: 'job.title', name: 'Job Title' },
  { id: 'job.status', name: 'Job Status' },
  { id: 'milestone.name', name: 'Milestone Name' },
  { id: 'milestone.status', name: 'Milestone Status' },
];

export default function ParamsModal({ isOpen, onClose, onAdd }: ParamsModalProps) {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedParam, setSelectedParam] = React.useState<string | null>(null);

  const filteredParams = params.filter(param => 
    param.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAdd = () => {
    if (selectedParam) {
      onAdd(selectedParam);
      onClose();
      setSelectedParam(null);
      setSearchQuery('');
    }
  };

  React.useEffect(() => {
    if (!isOpen) {
      setSelectedParam(null);
      setSearchQuery('');
    }
  }, [isOpen]);

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose}
      size="md"
      placement="center"
    >
      <ModalContent>
        <ModalHeader className="flex flex-col gap-1">
          Add Params
        </ModalHeader>
        <ModalBody>
          <Input
            placeholder="Search"
            startContent={<Search size={18} />}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            variant="flat"
            classNames={{
              input: "bg-transparent",
              inputWrapper: "bg-default-100",
            }}
          />
          <div className="space-y-1 max-h-[400px] overflow-y-auto">
            {filteredParams.map((param) => (
              <div
                key={param.id}
                className={`p-3 rounded-lg cursor-pointer transition-colors ${
                  selectedParam === param.id
                    ? "bg-primary/10 text-primary"
                    : "hover:bg-default-100"
                }`}
                onClick={() => setSelectedParam(param.id)}
              >
                {param.name}
              </div>
            ))}
          </div>
        </ModalBody>
        <ModalFooter>
          <Button
            variant="light"
            onPress={onClose}
          >
            Cancel
          </Button>
          <Button
            color="primary"
            onPress={handleAdd}
            isDisabled={!selectedParam}
          >
            Add
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
