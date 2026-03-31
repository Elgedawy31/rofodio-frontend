import { Card, CardHeader, CardBody } from "@heroui/card";
import {
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
  useDisclosure,
} from "@heroui/react";
import { EllipsisVertical } from "lucide-react";
import { AiFillFilePdf } from "react-icons/ai";
import {
  FileText,
  FileSpreadsheet,
  File,
  Image as ImageIcon,
} from "lucide-react";

import AddModal from "@rofodio/ui/add-modal";
import DeleteModal from "@rofodio/ui/del-modal";
import { useRef } from "react";
import { AddMediaFormRef } from "../../mediatab/components/AddMedia";
import { useParams } from "react-router-dom";
import UniCard from "@rofodio/ui/uni-card";
import AddFile from "./AddFile";
import { queryClient } from "@/lib/react-query";
import toast from "react-hot-toast";
import { FileMetadata, useUploadDocument } from "@/lib/actions/upload.actions";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
import { useProject, useUpdateProject } from "@/lib/actions/projects.actions";

interface fileProps extends FileMetadata {
  _id: string;
}

const getFileIcon = (file: FileMetadata) => {
  // if (preview) {
  //   return (
  //     <img
  //       src={preview}
  //       alt="preview"
  //       className="w-10 h-10 object-contain rounded"
  //     />
  //   );
  // }

  switch (file.type.toLowerCase()) {
    case "pdf":
      return <AiFillFilePdf className="w-[57px] h-[80px] text-red-500" />;
    case "doc":
    case "docx":
      return <FileText className="w-[47px] h-[60px] text-blue-500" />;
    case "xls":
    case "xlsx":
      return <FileSpreadsheet className="w-[47px] h-[60px] text-green-500" />;
    case "png":
    case "jpg":
    case "jpeg":
    case "gif":
    case "webp":
      return <ImageIcon className="w-[47px] h-[60px] text-purple-500" />;
    default:
      return <File className="w-[47px] h-[60px] text-[#264699]" />;
  }
};
const FileCard = ({ file }: { file: fileProps }) => {
  const formRef = useRef<AddMediaFormRef>(null);
  const { id } = useParams<{ id: string }>();
  const {
    isOpen: isEditModalOpen,
    onClose: onCloseEditModal,
    onOpen: onOpenEdit,
  } = useDisclosure();
  const {
    isOpen: isDeleteModalOpen,
    onClose: onCloseDeleteModal,
    onOpen: onOpenDelete,
    onOpenChange: onOpenDeleteModalChange,
  } = useDisclosure();

  const { uploadDocument, isPending: isUploading } = useUploadDocument();
  const { data: project } = useProject(id || "");
  const { updateProject, isPending: isUpdating } = useUpdateProject(id || "");

  // submit form
  const handleSubmitForm = () => {
    formRef.current?.submitForm();
  };

  const handleDeleteFile = async () => {
    const documents = project?.data?.documents.filter(
      (doc) => doc._id !== file._id
    );
    try {
      await updateProject(
        { documents },
        {
          onSuccess: () => {
            queryClient.refetchQueries({
              predicate: (query) =>
                (query.queryKey[0] as string).startsWith(`/projects/${id}`),
            });
            toast.success("Document deleted successfully");
            onCloseDeleteModal();
          },
        }
      );
    } catch (error) {
      showErrorToast(error);
    }
  };

  const handleSave = async (data: { file: any; title: string }) => {
    try {
      if (!data.file) {
        toast.error("Please select a file");
        return;
      }

      let uploadedFile;

      // Case 1: File is already uploaded (contains `url` or similar)
      if (data.file.url) {
        // If the file is already uploaded, use the existing file metadata
        uploadedFile = {
          ...data.file, // Use the existing file metadata
          title: data.title, // Update the title if needed
        };
      }
      // Case 2: File is a local file (contains `path` or similar)
      else if (data.file.path) {
        // Handle local file upload
        const fileExtension = data.file.path.split(".").pop();
        if (!fileExtension) {
          toast.error("Invalid file extension");
          return;
        }

        // Create a new File object (assuming you have access to the actual file)
        const newFile = new window.File(
          [data.file],
          `${data.title}.${fileExtension}`,
          {
            type: data.file.type,
          }
        );
        // Prepare FormData for upload
        const formData = new FormData();
        formData.append("document", newFile);

        // Upload the file
        const result = await uploadDocument(formData);
        if (!result || !result.data) {
          toast.error("Failed to upload file");
          return;
        }
        uploadedFile = result.data;
        toast.success("File uploaded successfully");
      } else {
        toast.error("Invalid file format");
        return;
      }
      // Ensure project data is available
      if (!project?.data) {
        toast.error("Project data not available");
        return;
      }
      const oldDocIndex = project.data.documents.findIndex(
        (d) => d._id === file._id
      );
      project.data.documents.splice(oldDocIndex, 1, uploadedFile);
      const documents = project.data.documents;

      // Update project documents
      // const documents = [...project.data.documents, docs];

      // Update the project
      await updateProject(
        {
          documents,
        },
        {
          onSuccess: () => {
            queryClient.refetchQueries({
              predicate: (query) =>
                (query.queryKey[0] as string).startsWith(`/projects/${id}`),
            });
            toast.success("File added successfully");
            onCloseEditModal();
          },
          onError: (error) => {
            showErrorToast(error);
          },
        }
      );
    } catch (error) {
      showErrorToast(error);
    }
  };
  return (
    <UniCard>
      <Card
        classNames={{
          base: "bg-transparent shadow-none",
          header: "p-0",
          body: "p-0",
        }}
      //   className="hover:scale-105"
      >
        <CardHeader>
          <div className="w-full flex justify-end">
            <Dropdown
              placement="bottom-end"
              classNames={{
                base: " rounded-1", // change arrow background
                content:
                  "bg-[#F6F8FC] dark:bg-gray-800 p-0 min-w-10 w-[120px] text-center",
              }}
            >
              <DropdownTrigger>
                {/* <Button variant="bordered">Open Menu</Button> */}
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
                  // onPress={() =>
                  //   navigate(`/productivity/dashboard/projects/edit/${id}`)
                  // }
                  onPress={onOpenEdit}
                >
                  Edit
                </DropdownItem>
                <DropdownItem
                  key="delete"
                  className="text-danger"
                  color="danger"
                  onPress={onOpenDelete}
                >
                  Delete
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
          </div>
        </CardHeader>
        <CardBody>
          <a
            href={file.url}
            target="_blank"
            rel="noopener noreferrer"
            className="cursor-pointer"
          >
            <div className="flex justify-center h-20">{getFileIcon(file)}</div>
            <div className="space-y-2">
              <h3 className="text-[#101010] dark:text-white text-base leading-[18px] truncate">
                {file.title}
              </h3>
              <p className="text-sm text-primary-500 dark:text-blue-400 leading-4 capitalize">
                {file.type}
              </p>
              {/* <p className="text-sm text-[#808081] dark:text-gray-400 leading-4 truncate">
                Last updated: {file.uploadDate}
              </p> */}
              <div className="flex flex-wrap gap-2">
                {/* <div className="w-fit p-[6px] rounded-[10px] text-sm capitalize bg-[#F6F8FC] dark:bg-gray-700 text-[#808081] dark:text-gray-400">
                  {file.job}
                </div> */}
                {file.size > 0 && (
                  <div className="w-fit p-[6px] rounded-[10px] text-sm bg-[#F6F8FC] dark:bg-gray-700 text-[#808081] dark:text-gray-400">
                    {(file.size / 1024).toFixed(2)} KB
                  </div>
                )}
              </div>
            </div>
          </a>
        </CardBody>
        {/* <CardFooter>
          <div className="w-full flex flex-wrap items-center gap-2">
            {file.tags?.map((tag, index) => (
              <div
                key={index}
                className="px-3 py-[3px] rounded-[10px] text-sm capitalize bg-[#26469926] text-[#264699] dark:bg-blue-900/30 dark:text-blue-400"
              >
                {tag}
              </div>
            ))}
          </div>
        </CardFooter> */}
      </Card>
      {/* modals  */}
      {isEditModalOpen && (
        <AddModal
          isOpen={isEditModalOpen}
          onClose={onCloseEditModal}
          onSave={handleSubmitForm}
          title={`Edit File`}
          size="2xl"
          cancelButtonText="Cancel"
          isLoading={isUploading || isUpdating}
        >
          <AddFile ref={formRef} onSave={handleSave} file={file} />
        </AddModal>
      )}
      {isDeleteModalOpen && (
        <DeleteModal
          isOpen={isDeleteModalOpen}
          onClose={onCloseDeleteModal}
          onOpenChange={onOpenDeleteModalChange}
          deleteHandler={handleDeleteFile}
          isPending={isUpdating}
          deleteMessage={`Are you sure to delete ${file.title} ?`}
        />
      )}
    </UniCard>
  );
};

export default FileCard;