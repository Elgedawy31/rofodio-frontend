import { SendHorizontal } from "lucide-react";
import AddModal from "@rofodio/ui/add-modal";
import { useState } from "react";
import toast from "react-hot-toast";

import UniTextInput from "@rofodio/ui/uni-text-input"
import avatar from "/avatar.jpg";
import MemberNotesModal from "./MmeberModalCard";
import dayjs from "dayjs";
import { FaSpinner } from "react-icons/fa";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
import { Button } from "@heroui/button";
import {
  MemberNote,
  useDeleteMemberNote,
} from "@/lib/actions/teamMember.actions";
import { queryClient } from "@/lib/react-query";

type MemberNotesProps = {
  isOpen: boolean;
  onOpenChange: () => void;
  onClose: () => void;
  onSubmit: (note: { note: string }) => void;
  name: string;
  notesData: MemberNote[] | [];
  position: string;
  isPending?: boolean;
  projectId?: string;
  memberId: string;
};

export default function MemberNotes({
  isOpen,
  onOpenChange,
  onClose,
  onSubmit,
  name,
  notesData,
  position,
  isPending,
  memberId,
  projectId,
}: MemberNotesProps) {
  const [selectedNote, setSelectedNote] = useState<any>(null);
  const [noteValue, setNoteValue] = useState("");
  const { deleteMemberNote, isPending: isDeleting } = useDeleteMemberNote({
    id: memberId,
    noteId: selectedNote?._id || "",
  });

  const handleDelete = async (note: any) => {
    try {
      setSelectedNote(note);
      await deleteMemberNote(
        { id: memberId, noteId: selectedNote?._id },
        {
          onSuccess: () => {
            queryClient.refetchQueries({
              predicate: (query) =>
                (query.queryKey[0] as string).startsWith(
                  `/projects/${projectId}`
                ),
            });
            // queryClient.refetchQueries({
            //   predicate: (query) =>
            //     (query.queryKey[0] as string).startsWith(
            //       `/team-members/${memberId}`
            //     ),
            // });
          },
        }
      );
      toast.success("Note deleted successfully");
    } catch (error) {
      showErrorToast(error);
    } finally {
      setSelectedNote(null);
    }
  };

  const handleFormSubmit = () => {
    onSubmit({ note: noteValue });
    setNoteValue("");
  };

  return (
    <>
      <AddModal
        size="2xl"
        isOpen={isOpen}
        onClose={onClose}
        title={name + " Notes"}
        hideFooter={true}
      >
        <div className="space-y-6">
          <div className="flex flex-col gap-6 max-h-[50vh] overflow-y-auto pr-2 pb-1">
            {notesData?.length > 0 &&
              notesData.map((note) => (
                <MemberNotesModal
                  key={note._id}
                  name={note.writer.fullName}
                  // position="Project Manager"
                  avatarUrl={avatar}
                  activity={note.note}
                  date={dayjs(note.createdAt).format("YYYY-MM-DD")}
                  onDelete={() => handleDelete(note)}
                  isDeleting={isDeleting && selectedNote?._id === note._id}
                />
              ))}
          </div>
          <form className="w-full">
            <div className="flex items-center gap-2">
              <UniTextInput
                type="textarea"
                placeholder="Your Notes"
                value={noteValue}
                onChange={(e) => setNoteValue(e.target.value)}
                minRows={1}
                maxRows={4}
              />
              <Button
                onPress={handleFormSubmit}
                className="bg-transparent group w-fit min-w-0 p-0 disabled:opacity-100"
                isDisabled={noteValue.trim().length === 0}
                isIconOnly
              >
                {isPending ? (
                  <FaSpinner size={16} className="animate-spin" />
                ) : (
                  <SendHorizontal
                    size={24}
                    className="group-disabled:text-[#525253] dark:group-disabled:text-gray-300 text-primary"
                  />
                )}
              </Button>
            </div>
          </form>
        </div>
      </AddModal>
    </>
  );
}