import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, Textarea, Select, SelectItem } from '@heroui/react';
import { MessageSquarePlus, X } from 'lucide-react';
import { useState } from 'react';
import UniUploadDoc from '@rofodio/ui/uni-upload-doc';
import useUploadFile from '@/shared/hooks/useUploadFile';
import { useAddComment } from '../hooks';
import toast from 'react-hot-toast';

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
  const [scope, setScope] = useState<'local' | 'global'>('local');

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
      toast.error('Please add a comment or upload a file');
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
        scope: scope,
      };

      if (mediaFiles.length > 0) {
        commentData.media = mediaFiles;
      }

      await addComment.mutateAsync({
        supportId: ticketId,
        data: commentData,
      });

      toast.success('Comment added successfully!');

      // Reset form
      setComment('');
      setFiles([]);
      setScope('local');
      onClose();
    } catch (error: any) {
      console.error('Error adding comment:', error);
      toast.error(error?.response?.data?.message || 'Failed to add comment');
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
              <MessageSquarePlus size={18} className="rounded-md" />
              <span className="text-lg font-semibold">Add Comment</span>
            </div>

            <Button
              isIconOnly
              variant="light"
              onPress={onClose}
              size="sm"
              className="text-gray-500 hover:text-gray-700 dark:text-gray-200 dark:hover:text-gray-50 border-2 border-gray-800 dark:border-gray-50 rounded-full !min-w-1 w-6 h-6">
              <X size={15} />
            </Button>
          </ModalHeader>

          <ModalBody className="space-y-4">
            {/* Comment Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Comment</label>
              <Textarea
                placeholder="Write your comment here..."
                value={comment}
                onValueChange={setComment}
                variant="bordered"
                minRows={3}
                maxRows={6}
                className="w-full mb-4"
              />
            </div>

            {/* Scope Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Comment Visibility</label>
              <Select
                placeholder="Select visibility scope"
                selectedKeys={[scope]}
                onSelectionChange={keys => {
                  const selectedKey = Array.from(keys)[0] as 'local' | 'global';
                  setScope(selectedKey);
                }}
                variant="bordered"
                className="w-full"
                classNames={{
                  trigger: 'min-h-unit-10',
                }}>
                <SelectItem key="local" value="local">
                  Local - Visible to internal team only
                </SelectItem>
                <SelectItem key="global" value="global">
                  Global - Visible to customer and team
                </SelectItem>
              </Select>
            </div>

            {/* File Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Attachments (Optional)</label>
              <UniUploadDoc fileType="all" onFilesChange={handleFilesChange} maxFiles={5} showFileList={true} className="border-0" title="" />
            </div>
          </ModalBody>

          <ModalFooter className="gap-2">
            <Button variant="bordered" onPress={onClose} className="w-full" isDisabled={isLoading}>
              Cancel
            </Button>
            <Button color="primary" onPress={handleSubmit} isLoading={isLoading} className="w-full bg-purple-600 hover:bg-purple-700">
              {isLoading ? 'Adding Comment...' : 'Add Comment'}
            </Button>
          </ModalFooter>
        </>
      </ModalContent>
    </Modal>
  );
};

export default AddCommentModal;
