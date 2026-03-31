import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, Textarea } from '@heroui/react';
import { MessageSquarePlus, X } from 'lucide-react';
import { useState } from 'react';
import UniUploadDoc from '@rofodio/ui/uni-upload-doc';
import useUploadFile from '../hooks/useUploadFile';
import { useAddComment } from '../hooks/useTickets';
import showToast from '@rofodio/utils/show-toast';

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

interface AddCommentModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onClose: () => void;
  ticketId: string;
}

const AddCommentModal = ({ isOpen, onOpenChange, onClose, ticketId }: AddCommentModalProps) => {
  const [comment, setComment] = useState('');
  const [files, setFiles] = useState<FileItem[]>([]);
  const [uploadedFileNames, setUploadedFileNames] = useState<string[]>([]);

  const uploadFile = useUploadFile({
    showSuccessToast: false,
    showErrorToast: true,
  });

  const addComment = useAddComment();

  const handleFilesChange = (newFiles: FileItem[]) => {
    setFiles(newFiles);
  };

  const handleSubmit = async () => {
    if (!comment.trim() && files.length === 0) {
      showToast('Please add a comment or upload a file', 'error');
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

      // Create comment with uploaded file names (only include media if there are files)
      const commentData: any = {
        comment: comment.trim(),
      };

      if (mediaFiles.length > 0) {
        commentData.media = mediaFiles;
      }

      await addComment.mutateAsync({
        ticketId,
        comment: commentData,
      });

      showToast('Comment added successfully!', 'success');

      // Reset form
      setComment('');
      setFiles([]);
      console.log(uploadedFileNames);
      setUploadedFileNames([]);
      onClose();
    } catch (error: any) {
      console.error('Error adding comment:', error);
      showToast(error?.response?.data?.message || 'Failed to add comment', 'error');
    }
  };

  const isLoading = uploadFile.isPending || addComment.isPending;

  return (
    <Modal
      backdrop="opaque"
      isOpen={isOpen}
      onClose={onClose}
      onOpenChange={onOpenChange}
      size="2xl"
      classNames={{
        base: 'bg-white rounded-lg shadow-lg dark:bg-gray-800',
        header: 'border-b border-gray-200 dark:border-gray-700 px-6 py-4',
        body: 'px-6 py-4',
        footer: 'px-6 py-4',
        closeButton: 'hidden',
      }}>
      <ModalContent>
        <>
          {/* Header */}
          <ModalHeader className="flex justify-between items-center gap-1">
            <div className="flex items-center gap-2">
              <MessageSquarePlus size={18} className="rounded-md text-purple-600" />
              <span className="text-lg font-semibold text-gray-900 dark:text-white">Add Comment</span>
            </div>

            <Button
              isIconOnly
              variant="light"
              onPress={onClose}
              size="sm"
              className="text-gray-500 hover:text-gray-700 dark:text-gray-200 dark:hover:text-gray-50 border-2 border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 rounded-full !min-w-1 w-8 h-8 transition-colors">
              <X size={16} />
            </Button>
          </ModalHeader>

          <ModalBody className="space-y-6">
            {/* Comment Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Comment
              </label>
              <Textarea
                placeholder="Write your comment here..."
                value={comment}
                onValueChange={setComment}
                variant="bordered"
                minRows={4}
                maxRows={8}
                className="w-full"
                classNames={{
                  input: 'resize-none text-gray-900 dark:text-gray-100',
                  inputWrapper: 'border-gray-300 dark:border-gray-600 hover:border-purple-400 focus-within:border-purple-500',
                }}
              />
            </div>

            {/* File Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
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
          </ModalBody>

          <ModalFooter className="gap-3 pt-6">
            <Button
              variant="bordered"
              onPress={onClose}
              className="flex-1 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              isDisabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              color="primary"
              onPress={handleSubmit}
              isLoading={isLoading}
              className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-medium"
            >
              {isLoading ? 'Adding Comment...' : 'Add Comment'}
            </Button>
          </ModalFooter>
        </>
      </ModalContent>
    </Modal>
  );
};

export default AddCommentModal;
