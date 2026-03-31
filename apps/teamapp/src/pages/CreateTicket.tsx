import { Card, Button, Input, Textarea } from "@heroui/react";
import { useState } from "react";
import useUploadFile from "../hooks/useUploadFile";
import { useCreateTicket } from "../hooks/useTickets";
import showToast from "@rofodio/utils/show-toast";
import { useSelector } from "react-redux";
import { RootState } from "@/store/Store";
import { useNavigate } from "react-router-dom";
import UniUploadDoc from "@rofodio/ui/uni-upload-doc";
interface UploadedFile {
  file: File;
  name: string;
  type: string;
  uploadDate: string;
  preview?: string;
}

interface ExistingFile {
  name: string;
  url: string;
  type: string;
  uploadDate?: string;
}

type FileItem = ExistingFile | UploadedFile;

export default function CreateTicket() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState<FileItem[]>([]);
  const { user } = useSelector((state: RootState) => state.auth)
  const navigate = useNavigate()
  const uploadFile = useUploadFile({
    showSuccessToast: false,
    showErrorToast: true,
  });

  const createTicket = useCreateTicket();

  const handleFilesChange = (newFiles: FileItem[]) => {
    setFiles(newFiles);
  };

  const handleCancel = () => {
    // Reset form
    setTitle("");
    setDescription("");
    setFiles([]);
    // Add navigation logic here if needed
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      showToast('Please enter a ticket title', 'error');
      return;
    }

    if (!description.trim()) {
      showToast('Please enter a ticket description', 'error');
      return;
    }

    try {
      // Upload files first if any
      const mediaFiles: { name: string }[] = [];

      for (const file of files) {
        if ('file' in file) {
          // This is a new file that needs to be uploaded
          const uploadResult = await uploadFile.mutateAsync(file.file);
          mediaFiles.push({ name: uploadResult.name });
        } else {
          // This is an existing file
          mediaFiles.push({ name: file.name });
        }
      }

      // Create ticket request payload
      const ticketData: any = {
        title: title.trim(),
        description: description.trim(),
        workspaceId: user?.workspace, // You may want to get this dynamically
      };

      if (mediaFiles.length > 0) {
        ticketData.media = mediaFiles;
      }

      // Create the ticket using the API
      await createTicket.mutateAsync(ticketData);

      showToast('Ticket created successfully!', 'success');

      // Reset form
      setTitle("");
      setDescription("");
      setFiles([]);
      navigate(-1)

    } catch (error: any) {
      console.error('Error creating ticket:', error);
      showToast(error?.response?.data?.message || 'Failed to create ticket', 'error');
    }
  };

  const isLoading = uploadFile.isPending || createTicket.isPending;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold mb-6">Create Ticket</h1>
        </div>
        <div className="flex justify-end gap-4">
          <Button
            variant="bordered"
            className="px-8 py-2 text-base font-semibold"
            onPress={handleCancel}
            isDisabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            color="primary"
            className="px-8 py-2 text-base font-semibold"
            onPress={handleSubmit}
            isLoading={isLoading}
          >
            {isLoading ? 'Creating Ticket...' : 'Submit'}
          </Button>
        </div>
      </div>

      <Card className="p-6 dark:bg-gray-800 rounded-xl">
        <h2 className="text-xl font-semibold mb-4">Ticket Details</h2>

        {/* Title Input */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Title</label>
          <Input
            placeholder="Enter ticket title"
            value={title}
            onValueChange={setTitle}
            variant="bordered"
            className="w-full"
          />
        </div>

        {/* Description Input */}
        <div className="mb-6">
          <label className="block text-base font-semibold mb-2">Description</label>
          <Textarea
            placeholder="Describe the issue or request in detail"
            variant="bordered"
            minRows={4}
            value={description}
            onValueChange={setDescription}
            className="w-full"
          />
        </div>

        {/* File Upload */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">
            Attachments (Optional)
          </label>
          <UniUploadDoc
            fileType="all"
            onFilesChange={handleFilesChange}
            maxFiles={5}
            showFileList={true}
            className="border-0"
            title=""
          />
        </div>

      </Card>
    </div>
  );
}
