import React, { useRef } from "react";
import { Pencil, Trash2 } from "lucide-react";
import UniCard from "@rofodio/ui/uni-card";
import { useUpdateNote } from "@/lib/actions/notes.actions";
import { useDisclosure } from "@heroui/react";
import AddModal from "@rofodio/ui/add-modal";
import EditNote, { EditNoteFormRef } from "./EditNote";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
import { queryClient } from "@/lib/react-query";
import toast from "react-hot-toast";
import { useParams } from "react-router-dom";
import Note from "@/types/note.type";

interface NoteCardProps {
  note: Note;
  onDelete: (note: Note) => void;
}

const NoteCard: React.FC<NoteCardProps> = ({ note, onDelete }) => {
  const mediaRef = useRef<EditNoteFormRef>(null);
  const { id: projectId } = useParams<{ id: string }>();

  const { isOpen, onOpen, onClose } = useDisclosure();

  const { updateNote, isPending: isUpdating } = useUpdateNote(note._id);

  const handleSave = async (data: { title: string; description: string }) => {
    try {
      await updateNote(data, {
        onSuccess: () => {
          queryClient.refetchQueries({
            predicate: (query) =>
              (query.queryKey[0] as string).startsWith(
                `/projects/${projectId}`
              ),
          });
          toast.success("Note updated successfully");
          onClose();
        },
      });
    } catch (error) {
      showErrorToast(error);
    }
  };
  // submit form
  const handleSubmit = () => {
    mediaRef.current?.submitForm();
  };
  return (
    <>
      <UniCard>
        <div className="flex flex-col gap-3 h-full">
          <div className="flex justify-between items-center">
            <span className="text-xs text-[#101010] dark:text-gray-100">
              {new Date(note.createdAt).toLocaleDateString()}
            </span>
            <div className="flex gap-1">
              {/* Edit functionality will be implemented later */}
              <button
                onClick={onOpen}
                className="w-5 h-5 flex items-center justify-center rounded-full bg-[#EBF3FF] hover:bg-[#EBF3FF] dark:hover:bg-gray-800 transition-colors"
              >
                <Pencil className="w-3 h-3 text-black dark:text-black" />
              </button>
              <button
                onClick={() => onDelete(note)}
                className="w-5 h-5 flex items-center justify-center rounded-full bg-[#EBF3FF] hover:bg-[#EBF3FF] dark:hover:bg-gray-800 transition-colors"
              >
                <Trash2 className="w-3 h-3 text-red-500 dark:text-red-400" />
              </button>
            </div>
          </div>
          <div className="flex-1 flex flex-col justify-between gap-3">
            <h3 className="text-sm font-medium text-[#101010] dark:text-gray-100">
              {note.title}
            </h3>
            <p className="text-sm leading-4 text-[#808081] dark:text-gray-300 flex-grow">
              {note.description}
            </p>
            <p className="text-xs text-[#808081] dark:text-gray-400 leading-[14px]">
              Last updated: {new Date(note.updatedAt).toLocaleDateString()}
            </p>
          </div>
        </div>
      </UniCard>
      <AddModal
        title="Edit Note"
        isOpen={isOpen}
        onClose={onClose}
        onSave={handleSubmit}
        isLoading={isUpdating}
      >
        <EditNote ref={mediaRef} onSave={handleSave} note={note} />
      </AddModal>
    </>
  );
};

export default NoteCard;