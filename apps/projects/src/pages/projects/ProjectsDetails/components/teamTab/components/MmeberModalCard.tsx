import { Trash2 } from "lucide-react";
import React from "react";
import DeleteModal from "@rofodio/ui/del-modal";
import UniCard from "@rofodio/ui/uni-card";

interface MemberNotesModalProps {
  name: string;
  // position: string;
  avatarUrl: string;
  activity: string;
  date: string;
  onDelete?: () => void;
  isDeleting?: boolean;
}

const MemberNotesModal = ({
  name,
  // position,
  avatarUrl,
  activity,
  date,
  onDelete,
  isDeleting,
}: MemberNotesModalProps) => {
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);
  const handleDeleteClick = () => {
    setIsDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      if (onDelete) {
        await onDelete();
      }
    } finally {
      setIsDeleteOpen(false);
    }
  };

  return (
    <UniCard className="!p-2 !pb-4 rounded-lg">
      <div className="flex flex-col gap-4">
        {/* Header with Avatar and Info */}
        <div className="h-fit flex items-center gap-4">
          <img
            src={avatarUrl}
            alt={name}
            className="w-[53px] h-[53px] rounded-full object-cover"
          />
          <div className="h-[53px] flex flex-col justify-center text-[#101010] dark:text-white">
            <h2 className="font-medium">{name}</h2>
            {/* <span className="">{position}</span> */}
          </div>
          <div className="ml-auto">
            <div
              onClick={handleDeleteClick}
              className="flex items-center justify-center w-5 h-5 bg-[#EBF3FF] dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 cursor-pointer group transition-colors rounded-full"
            >
              <Trash2 className="w-3 h-3 text-red-600 dark:text-red-400 group-hover:scale-[1.1] transition-transform" />
            </div>
          </div>
        </div>

        {/* Activity Description */}
        <div className="flex justify-between gap-2">
          <p className="text-[#101010] dark:text-gray-200 leading-[16.41px] truncate">
            {activity}
          </p>
          <span className="text-sm text-[#808081] dark:text-gray-400 leading-[16.41px] min-w-[75px]">
            {date}
          </span>
        </div>
      </div>
      <DeleteModal
        isOpen={isDeleteOpen}
        onOpenChange={() => setIsDeleteOpen(!isDeleteOpen)}
        onClose={() => setIsDeleteOpen(false)}
        deleteHandler={handleDeleteConfirm}
        isPending={isDeleting || false}
        deleteMessage={`Are you sure you want to delete note from "${name}"?`}
      />
    </UniCard>
  );
};

export default MemberNotesModal;
