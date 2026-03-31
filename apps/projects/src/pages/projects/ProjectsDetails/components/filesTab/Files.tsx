import { useRef } from "react";
import FileCard from "./components/FileCard";
import { useDisclosure } from "@heroui/react";
import AddModal from "@rofodio/ui/add-modal";
import AddFile from "./components/AddFile";
import { Clipboard } from "lucide-react";
import TabHeader from "@rofodio/ui/tab-header";
import { AddMediaFormRef } from "../mediatab/components/AddMedia";
import { useProject, useUpdateProject } from "@/lib/actions/projects.actions";
import { useParams } from "react-router-dom";
import NoDataMsg from "@rofodio/ui/no-data";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
import toast from "react-hot-toast";
import { queryClient } from "@/lib/react-query";
import { useUploadDocument } from "@/lib/actions/upload.actions";

const Files = () => {
  const formRef = useRef<AddMediaFormRef>(null);
  const { id } = useParams<{ id: string }>();
  const { isOpen, onOpen, onClose } = useDisclosure();

  const { uploadDocument, isPending: isUploading } = useUploadDocument();

  const { data: project } = useProject(id || "");
  const { updateProject, isPending: isUpdating } = useUpdateProject(id || "");

  // submit form
  const handleSubmitForm = () => {
    formRef.current?.submitForm();
  };
  const handleSave = async (data: { file: any; title: string }) => {
    try {
      if (!data.file) {
        toast.error("Please select a file");
        return;
      }
      // Create a new File object with the description as the name
      const fileExtension = data.file.name.split(".").pop();
      const newFile = new File([data.file], `${data.title}.${fileExtension}`, {
        type: data.file.type,
      });
      const formData = new FormData();
      formData.append("document", newFile);

      const uploadedFile = await uploadDocument(formData);
      toast.success("File uploaded successfully");
      if (!project?.data) return;
      const documents = [...project.data.documents, uploadedFile.data];
      // const jobData = { ...relatedJob, media: documents };
      const result = await updateProject(
        {
          documents,
        },
        // { ...project?.data },
        {
          onSuccess: () => {
            queryClient.refetchQueries({
              predicate: (query) =>
                (query.queryKey[0] as string).startsWith(`/projects/${id}`),
            });
            toast.success("File added successfully");
            onClose();
          },
        }
      );
    } catch (error) {
      showErrorToast(error);
    }
  };
  return (
    <main className="space-y-6 mt-4">
      <TabHeader
        title="Files"
        showFilters={false}
        buttonProps={{
          label: "Add File",
          // onClick: () =>
          //   navigate(`/productivity/dashboard/projects/edit/${id}`),
          onClick: onOpen,
        }}
      />
      {project?.data?.documents?.length === 0 && (
        <NoDataMsg
          icon={Clipboard}
          title="No Files Available"
          message="Get started by adding your first file"
        />
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4  gap-x-4 gap-y-6">
        {project?.data?.documents?.map((file) => (
          <div className="" key={file._id}>
            {/* @ts-ignore */}
            <FileCard file={file} />
          </div>
        ))}
      </div>
      {isOpen && (
        <AddModal
          isOpen={isOpen}
          onClose={onClose}
          onSave={handleSubmitForm}
          title={`Add File`}
          size="2xl"
          cancelButtonText="Cancel"
          isLoading={isUploading || isUpdating}
        >
          <AddFile ref={formRef} onSave={handleSave} />
        </AddModal>
      )}
    </main>
  );
};

export default Files;