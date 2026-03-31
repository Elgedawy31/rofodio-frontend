import { File, FileCheck2, FileX2, Pencil, Trash2 } from "lucide-react";
import UniCard from "@rofodio/ui/uni-card";
import AddModal from "@rofodio/ui/add-modal";
import NoteForm from "./AddNoteForm";
import { Card, CardBody, CardHeader, useDisclosure } from "@heroui/react";
import { useRef } from "react";
import DeleteModal from "@rofodio/ui/del-modal";
import Note from "@/types/note.type";
import { formatDay } from "@/utils/date";
import { truncateText } from '@rofodio/utils/truncate.tsx';
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useDeleteNote, useEditNote } from "@/lib/actions/notes.actions";
import toast from "react-hot-toast";
import axios from "axios";
import { NoteInputs } from "@/lib/schemas/notes.schema";
import { useUploadDocument } from "@/lib/actions/upload.actions";
import { showErrorToast } from "@rofodio/ui/show-error-toast";

const NoteDocumentCard = ({ note }: { note: Note }) => {
  const formRef = useRef<{ submitForm: () => void } | null>(null);
  const {
    isOpen: isOpenEdit,
    onOpen: onOpenEdit,
    onClose: onCloseEdit,
  } = useDisclosure();
  const {
    isOpen: isOpenDelete,
    onOpen: onOpenDelete,
    onClose: onCloseDelete,
    onOpenChange: onOpenDeleteChange,
  } = useDisclosure();

  const isSmallScreen = useMediaQuery("(max-width: 640px)");

  const { editNote, isPending: isPendingEdit } = useEditNote({ id: note?._id });
  const { uploadDocument, isPending: isPendingUpload } = useUploadDocument();

  const handleSubmit = async (data: NoteInputs) => {
    // console.log("Form submitted with data:", data);
    try {
      let document;
      // Case 1: If there is no document, send `null`
      if (!data?.document) {
        document = null;
      }
      // Case 2: If there is an old document (URL exists), keep it
      // @ts-ignore
      else if (data.document.url) {
        document = {
          url: note?.document?.url,
          size: note?.document?.size,
          title: note?.document?.title,
          type: note?.document?.type,
        };
      }
      // Case 3: If a new document is added (file exists), update it
      // @ts-ignore
      else if (data?.document?.file) {
        // @ts-ignore
        const file = data.document?.file;
        const formData = new FormData();
        formData.append("document", file);
        const uploadResponse = await uploadDocument(formData);
        toast.success("Document uploaded successfully");

        document = {
          url: uploadResponse?.data?.url,
          size: uploadResponse?.data?.size,
          title: uploadResponse?.data?.title,
          type: uploadResponse?.data?.type,
        };
      }
      // Prepare the data to submit
      const dataToSubmit = {
        title: data?.title,
        description: data?.description,
        contact: note?.contact?.id,
        document: document, // Include the document object (null, old, or new)
      };
      // console.log(dataToSubmit);
      // Submit the data
      await editNote(dataToSubmit);
      toast.success("Note edited successfully");
      onCloseEdit();
    } catch (error) {
      if (error instanceof Error) {
        if (axios.isAxiosError(error)) {
          showErrorToast(
            error.response?.data.message || "An unexpected error occurred"
          );
        } else {
          showErrorToast(error.message);
        }
      } else {
        showErrorToast("An unexpected error occurred");
      }
    }
  };

  const handleModalSave = () => {
    formRef.current?.submitForm();
  };

  const { deleteNote, isPending: isPendingDelete } = useDeleteNote({
    id: note._id,
  });

  const handleDeleteNote = async () => {
    try {
      await deleteNote({ id: note?._id });
      toast.success("Note deleted successfully");
      onCloseDelete();
    } catch (error) {
      if (error instanceof Error) {
        if (axios.isAxiosError(error)) {
          showErrorToast(
            error.response?.data.message || "An unexpected error occurred"
          );
        } else {
          showErrorToast(error.message);
        }
      } else {
        showErrorToast("An unexpected error occurred");
      }
    }
  };
  return (
    <>
      <UniCard>
        <Card
          classNames={{
            base: "shadow-none bg-transparent",
            header: "p-0 pt-1 px-2",
            body: "p-0 pt-[30.5px] pb-[10px] px-2",
            footer: "p-0",
          }}
        >
          <CardHeader>
            <div className="w-full flex justify-between items-center">
              <div className="flex items-center gap-4">
                <h3 className="text-black dark:text-white leading-[18px]">
                  {truncateText(note?.title, isSmallScreen ? 25 : 50)}
                </h3>
                <h3 className="text-xs text-gray-500 dark:text-gray-400 leading-[18px]">
                  {formatDay(note?.createdAt)}
                </h3>
              </div>
              <div className="flex gap-2 items-center">
                {note?.document && (
                  <FileCheck2 className="w-5 h-5 text-green-300" />
                )}
                <button className="p-1 hover:bg-[#EBF3FF90] transition-colors rounded-full bg-[#EBF3FF]">
                  <Pencil
                    className="w-5 h-5 text-[#101010]"
                    onClick={onOpenEdit}
                  />
                </button>
                <button className="p-1 hover:bg-[#EBF3FF90] transition-colors rounded-full bg-[#EBF3FF]">
                  <Trash2
                    className="w-5 h-5 text-[#101010]"
                    onClick={onOpenDelete}
                  />
                </button>
              </div>
            </div>
          </CardHeader>
          <CardBody>
            <p className="text-black dark:text-gray-300 leading-[18px]">
              {note?.description}
            </p>
          </CardBody>
        </Card>
      </UniCard>
      {isOpenEdit && (
        <AddModal
          size="2xl"
          isOpen={isOpenEdit}
          onClose={onCloseEdit}
          onSave={handleModalSave}
          title="Edit Note"
          isLoading={isPendingEdit || isPendingUpload}
        >
          <NoteForm onSave={handleSubmit} ref={formRef} values={note} />
        </AddModal>
      )}
      {isOpenDelete && (
        <DeleteModal
          isOpen={isOpenDelete}
          onClose={onCloseDelete}
          onOpenChange={onOpenDeleteChange}
          deleteHandler={handleDeleteNote}
          isPending={isPendingDelete}
          deleteMessage={`Are you sure to delete ${note?.title}?`}
        />
      )}
    </>
  );
};

export default NoteDocumentCard;
