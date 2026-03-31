import UniModal from "@/components/modals/UniModal";
import { Input } from "@heroui/react";
import { Select, SelectItem } from "@heroui/react";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
}

function SearchModal({ isOpen, onClose, onSave }: SearchModalProps) {
  const type = [
    { key: "pdf", label: "PDF" },
    { key: "png", label: "PNG" },
    { key: "jpg", label: "Jpg" },
  ];
  const owner = [
    { key: "anyOne", label: "Any One" },
    { key: "admin", label: "Admin" },
  ];
  const dateModified = [
    { key: "anyTime", label: "Any Time" },
    { key: "last24Hours", label: "Last 24 Hours" },];

  return (
    <div>
      <UniModal
        isOpen={isOpen}
        onClose={onClose}
        title="Search Filter"
        onSave={onSave}
        saveButtonText="Search"
        cancelButtonText="Cancel"
        isLoading={false}
      >
        <div className="flex flex-col gap-2 space-y-2">
          <div className="flex  w-full flex-wrap md:flex-nowrap gap-4 ">
            <Select
              labelPlacement="outside"
              variant={"bordered"}
              className="max-w-full" 
              label="Type">
              {type.map((type) => (
                <SelectItem key={type.key}>{type.label}</SelectItem>
              ))}
            </Select>
          </div>
          <div className="flex w-full flex-wrap md:flex-nowrap gap-4 ">
            <Select
              labelPlacement="outside"
              variant={"bordered"}
              className="max-w-full py-1" 
              label=" Owner">
              {owner.map((owner) => (
                <SelectItem key={owner.key}>{owner.label}</SelectItem>
              ))}
            </Select>
          </div>
          <div className="flex flex-col gap-2">

            <Input
              key={"outside"}
              variant="bordered"
              label="Tags"
              labelPlacement={"outside"}
              placeholder="Enter Words find in the file"
              type="text"

            />
          </div>
          <div className="flex flex-col gap-2">
            
            <Input
              key={"outside"}
              variant="bordered"
              label="Includes the Words"
              labelPlacement={"outside"}
              placeholder="Enter Words find in the file"
              type="text"

            />
          </div>
          <div className="flex flex-col gap-2">

            <Input
              key={"outside"}
              variant="bordered"
              label="File Name"
              labelPlacement={"outside"}
              placeholder="new file"
              type="text"

            />
          </div>
          <div className="flex w-full flex-wrap md:flex-nowrap gap-4 ">
            <Select
              labelPlacement="outside"
              variant={"bordered"}
              className="max-w-full" 
              label="Date Modified">
              {dateModified.map((dateModified) => (
                <SelectItem key={dateModified.key}>{dateModified.label}</SelectItem>
              ))}
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Input
              key={"outside"}
              variant="bordered"
              label="Shared To"
              labelPlacement={"outside"}
              placeholder="Shared To"
              type="text"
            />
          </div>
        </div>
      </UniModal>
    </div>
  )
}

export default SearchModal