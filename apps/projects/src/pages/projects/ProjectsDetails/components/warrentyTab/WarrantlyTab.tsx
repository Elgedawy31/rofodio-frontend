import React, { useEffect, useMemo, useCallback, useState } from "react";
import WarrantyCard from "./components/WarrantryCard";
import AddModal from "@rofodio/ui/add-modal";
import WarrentyForm from "./components/WarrantyForm";
import { WarrantyInput } from "@/lib/schemas/warranty.schema";
import {
  useCreateWarranty,
  useWarranties,
  useDeleteWarranty,
} from "@/lib/actions/warranty.actions";
import TabHeader from "@rofodio/ui/tab-header";
import { useJobs } from "@/lib/actions/jobs.actions";
import { useParams } from "react-router-dom";
import { useUploadMultiDocuments } from "@/lib/actions/upload.actions";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import NoDataMsg from "@rofodio/ui/no-data";
import { Clipboard } from "lucide-react";
import toast from "react-hot-toast";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
import { Warranty } from "@/types/warranty.type";

// Component Props type matching WarrantyCard's expected type
interface TransformedWarranty extends Warranty {
  coveragePeriod: string;
  progress: number;
  remaining: string;
}

function WarrentlyTab() {
  const [open, setOpen] = React.useState(false);
  const { id: projectId } = useParams();
  const formRef = React.useRef<{ submitForm: () => void } | null>(null);
  const [createNoteLoading, setCreateNoteLoading] = useState(false);
  const { createWarranty, isPending: isCreating } = useCreateWarranty();
  const { data: jobsData } = useJobs({ projectId });
  const [sequenceOptions, setSequenceOptions] = React.useState<
    { label: string; value: string }[]
  >([]);
  const { uploadDocuments, isPending: isUploading } = useUploadMultiDocuments();

  const { data: warrentiesData, isPending: isLoading } = useWarranties({
    page: 0,
    limit: 100,
    projectId,
  });

  const [selectedId, setSelectedId] = React.useState<string>("");
  const { deleteWarranty, isPending: isDeleting } = useDeleteWarranty({
    id: selectedId,
  });

  const handleDelete = useCallback(
    async (id: string) => {
      if (isDeleting) return;

      try {
        setSelectedId(id);
        await deleteWarranty({ id });
        toast.success("Warranty deleted successfully");
      } catch (error) {
        showErrorToast(error);
      } finally {
        setSelectedId("");
      }
    },
    [deleteWarranty, isDeleting]
  );

  const transformedWarranties = useMemo(() => {
    if (!warrentiesData?.data) return [];

    return (warrentiesData.data as unknown as Warranty[]).map(
      (warranty): TransformedWarranty => {
        // Ensure we have valid dates
        const startDate = new Date(warranty.startDate || new Date());
        const endDate = new Date(warranty.endDate || new Date());
        const now = new Date();

        // Calculate total duration and remaining time
        const totalDuration = endDate.getTime() - startDate.getTime();
        const remainingTime = endDate.getTime() - now.getTime();
        const progress = Math.max(
          0,
          Math.min(100, 100 - (remainingTime / totalDuration) * 100)
        );

        // Format remaining time
        const remainingDays = Math.ceil(remainingTime / (1000 * 60 * 60 * 24));
        const remaining =
          remainingDays > 0 ? `${remainingDays} days remaining` : "Expired";

        return {
          ...warranty,
          coveragePeriod: `${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`,
          progress,
          remaining,
        };
      }
    );
  }, [warrentiesData?.data]);

  const handleSubmit = async (data: WarrantyInput) => {
    try {
      await createWarranty({
        ...data,
        project: projectId,
      });
      toast.success("Warranty created successfully");
      setOpen(false);
    } catch (error) {
      showErrorToast(error);
    }
  };

  const handleModalSave = () => {
    formRef.current?.submitForm();
  };

  useEffect(() => {
    if (jobsData?.data) {
      const options = jobsData.data.map((job) => ({
        label: job.title,
        value: job._id,
      }));
      setSequenceOptions(options);
    }
  }, [jobsData]);
  return (
    <div className="space-y-6 mt-4">
      <TabHeader
        title="Warranty"
        showFilters={false}
        buttonProps={{
          label: "Add warranty",
          onClick: () => setOpen(true),
        }}
      />
      {transformedWarranties.length === 0 && !isLoading && (
        <NoDataMsg
          icon={Clipboard}
          title="No Warranty Found"
          message="Add a new warranty to get started"
        />
      )}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 ">
        {isLoading ? (
          <div className="col-span-full">
            <LoadingSpinner />
          </div>
        ) : (
          transformedWarranties.length > 0 &&
          transformedWarranties.map((warranty) => (
            <WarrantyCard
              key={warranty.id}
              warranty={warranty}
              isLoading={isDeleting}
              onDelete={() => handleDelete(warranty.id)}
              uploadDocument={uploadDocuments}
              sequenceOptions={sequenceOptions}
              projectId={projectId}
            />
          ))
        )}
      </div>

      <AddModal
        size="2xl"
        isOpen={open}
        onClose={() => setOpen(false)}
        onSave={handleModalSave}
        isLoading={isCreating || isUploading || isDeleting || createNoteLoading}
        title="Add New Warranty"
      >
        <WarrentyForm
          setCreateNoteLoading={setCreateNoteLoading}
          uploadDocument={uploadDocuments}
          onSave={handleSubmit}
          ref={formRef}
          sequenceOptions={sequenceOptions}
          projectId={projectId}
        />
      </AddModal>
    </div>
  );
}

export default WarrentlyTab;