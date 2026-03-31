import React, { useState } from "react";
import {
  Progress,
  Chip,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
} from "@heroui/react";
import { ChevronUp, EllipsisVertical, FileText } from "lucide-react";
import CardContainer from "@rofodio/ui/card-container";
import DeleteModal from "@rofodio/ui/del-modal";
import AddModal from "@rofodio/ui/add-modal";
import WarrantyForm from "./WarrantyForm";
import { type WarrantyInput } from "@/lib/schemas/warranty.schema";
import { useUpdateWarranty } from "@/lib/actions/warranty.actions";
import toast from "react-hot-toast";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
import { Warranty } from "@/types/warranty.type";
import dayjs from "dayjs";

type Status = "active" | "expired" | "cancelled";

interface StatusConfig {
  color: "success" | "danger" | "warning" | "default";
  className: string;
}
interface TransformedWarranty extends Warranty {
  coveragePeriod: string;
  progress: number;
  remaining: string;
}

interface WarrantyCardProps {
  warranty: TransformedWarranty;
  onDelete: () => Promise<void>;
  isLoading: boolean;
  uploadDocument: any;
  sequenceOptions: { label: string; value: string }[];
  jobId?: string;
}

const getStatusColor = (status: Status): StatusConfig => {
  switch (status.toLowerCase()) {
    case "active":
      return { color: "success", className: "bg-success-50 text-success-600" };
    case "expired":
      return { color: "danger", className: "bg-danger-50 text-danger-600" };
    case "cancelled":
      return { color: "warning", className: "bg-warning-50 text-warning-600" };
    default:
      return { color: "default", className: "bg-default-50 text-default-600" };
  }
};

const WarrantyCard: React.FC<WarrantyCardProps> = ({
  warranty,
  onDelete,
  isLoading,
  uploadDocument,
  sequenceOptions,
  jobId,
}) => {
  const statusConfig = getStatusColor(warranty.status);
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);
  const [selectedWarrent, setSelectedWarrent] = React.useState<Warranty | null>(
    null
  );
  const [open, setOpen] = React.useState(false);
  const [createNoteLoading, setCreateNoteLoading] = useState(false);

  const [showDocuments, setShowDocuments] = React.useState(false);
  const formRef = React.useRef<{ submitForm: () => void } | null>(null);

  const { updateWarranty, isPending: isUpdating } = useUpdateWarranty(
    warranty.id
  );

  const handleSubmit = async (data: WarrantyInput) => {
    try {
      await updateWarranty({
        ...data,
        job: jobId,
      });
      toast.success("Warranty updated successfully");
      setOpen(false);
    } catch (error) {
      showErrorToast(error);
    }
  };

  const handleModalSave = () => {
    formRef.current?.submitForm();
  };
  return (
    <CardContainer className="w-full">
      <div className="gap-4">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-2">
            <h2 className="font-medium text-[#101010] dark:text-white">
              {warranty?.title}
            </h2>
            <Chip
              variant="flat"
              color={statusConfig?.color}
              className={`px-3 h-8  ${statusConfig?.className} rounded-lg`}
            >
              {warranty?.status}
            </Chip>
          </div>

          <Dropdown
            placement="bottom-end"
            classNames={{
              base: " rounded-1", // change arrow background
              content:
                "bg-[#F6F8FC] dark:bg-gray-800 p-0 min-w-10 w-[120px] text-center",
            }}
          >
            <DropdownTrigger>
              <EllipsisVertical className="cursor-pointer" />
            </DropdownTrigger>
            <DropdownMenu aria-label="Static Actions">
              <DropdownItem
                key="new"
                classNames={
                  {
                    // base: "w-4",
                  }
                }
                onPress={() => setOpen(true)}
              >
                Edit
              </DropdownItem>
              <DropdownItem
                key="delete"
                className="text-danger"
                color="danger"
                onPress={() => setIsDeleteOpen(true)}
              >
                Delete
              </DropdownItem>
            </DropdownMenu>
          </Dropdown>
        </div>

        <div className="space-y-4 mt-4">
          <div>
            <h3 className="text-[#808081] dark:text-gray-400 leading-[18px] mb-2">
              Coverage Period
            </h3>
            <p className="text-[#101010] leading-[18px] dark:text-gray-200">
              {warranty?.coveragePeriod}
            </p>
          </div>

          <div>
            <h3 className="text-[#808081] dark:text-gray-400 leading-[18px] mb-2">
              Provider
            </h3>
            <p className="text-[#101010] leading-[18px] dark:text-gray-200">
              {warranty?.provider}
            </p>
          </div>

          <div>
            <h3 className="text-[#808081] dark:text-gray-400 leading-[18px] mb-2">
              Note
            </h3>
            <p>{warranty?.note}</p>
          </div>

          <div className="pt-2">
            <Progress
              size="md"
              value={warranty?.progress}
              color={statusConfig?.color}
              className="max-w-full h-2"
            />
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">
              {warranty?.remaining}
            </p>
          </div>

          <div className="border-t dark:border-gray-700 pt-4 mt-2">
            <button
              onClick={() => setShowDocuments(!showDocuments)}
              className="w-full flex justify-between items-center text-primary-500 leading-18px dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-300"
            >
              <div className="flex items-center gap-2">
                <FileText className="w-6 h-6 text-primary-500 dark:text-primary-300" />
                <span className="mr-2">
                  {showDocuments ? "Hide" : "Show"} Documents
                </span>
              </div>
              <ChevronUp
                className={`h-4 w-4 transform transition-transform ${showDocuments ? "" : "rotate-180"
                  }`}
              />
            </button>
            {showDocuments && warranty?.documents?.length > 0 && (
              <div className="mt-4 space-y-3">
                {warranty.documents.map((doc) => (
                  <div
                    key={doc?._id}
                    className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          doc.type === "pdf"
                            ? "/pdf-icon.png"
                            : doc.type === "excel"
                              ? "/excel-icon.png"
                              : "/word-icon.png"
                        }
                        alt={doc?.type}
                        className="w-8 h-8"
                      />
                      <div>
                        <p className="font-medium text-[#101010] leading-[18px] dark:text-gray-200">
                          {doc?.title}
                        </p>
                        <p className="text-sm text-gray-500">
                          {(doc?.size / 1024).toFixed(2)} KB
                        </p>
                      </div>
                    </div>
                    <a
                      href={doc?.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-600 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-300"
                    >
                      Open
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <DeleteModal
        isOpen={isDeleteOpen}
        onOpenChange={() => setIsDeleteOpen(!isDeleteOpen)}
        onClose={() => {
          setIsDeleteOpen(false);
          setSelectedWarrent(null);
        }}
        deleteHandler={onDelete}
        isPending={isLoading}
        deleteMessage={`Are you sure you want to delete Warranty "${warranty?.title}"?`}
      />

      <AddModal
        size="2xl"
        isOpen={open}
        onClose={() => setOpen(false)}
        onSave={handleModalSave}
        isLoading={isLoading || isUpdating || createNoteLoading}
        title="Edit Warranty"
      >
        <WarrantyForm
          setCreateNoteLoading={setCreateNoteLoading}
          forEdit={true}
          uploadDocument={uploadDocument}
          onSave={handleSubmit}
          ref={formRef}
          sequenceOptions={sequenceOptions}
          jobId={jobId}
          values={{
            title: warranty?.title,
            provider: warranty?.provider,
            status: warranty?.status,
            job: "", // This will be selected from sequenceOptions
            startDate: dayjs(warranty?.startDate).format("YYYY-MM-DD"),
            endDate: dayjs(warranty?.endDate).format("YYYY-MM-DD"),
            documents: warranty?.documents, // Pass full document objects instead of just URLs
            note: warranty?.note || "",
          }}
        />
      </AddModal>
    </CardContainer>
  );
};

export default WarrantyCard;