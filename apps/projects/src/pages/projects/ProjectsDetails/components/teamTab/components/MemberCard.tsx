import { useDisclosure } from "@heroui/react";
import { FileText, Mail, Phone, Trash2 } from "lucide-react";
import MemberNote from "./MemberNoteModal";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import UniCard from "@rofodio/ui/uni-card";
import toast from "react-hot-toast";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
import { useProject, useUpdateProject } from "@/lib/actions/projects.actions";
import DeleteModal from "@rofodio/ui/del-modal";
import { queryClient } from "@/lib/react-query";
import {
  MemberNote as MemberNoteType,
  useCreateMemberNote,
} from "@/lib/actions/teamMember.actions";
import SendEmailModal from "./SendEmailModal";
import MakeCallBtn from "@/components/client/Call/MakeCallBtn";
interface MemberCardProps {
  name: string;
  email: string;
  position: string;
  status: "limited_access" | "admin_access" | "standard_access";
  image?: string;
  documentsCount?: number;
  id: string | number;
  notesData: MemberNoteType[];
}

const MemberCard = ({
  name,
  email,
  position,
  status = "standard_access",
  image,
  id,
  documentsCount = 3,
  notesData,
}: // notes,
  MemberCardProps) => {
  const navigate = useNavigate();
  const { id: projectId } = useParams<{ id: string }>();
  const [isOpen, setIsOpen] = useState(false);
  const [openSendEmail, setOpenSendEmail] = useState(false)

  const {
    isOpen: isDeleteModalOpen,
    onClose: onCloseDeleteModal,
    onOpen: onOpenDelete,
    onOpenChange: onOpenDeleteModalChange,
  } = useDisclosure();

  const { data: project } = useProject(projectId || "");
  const { updateProject, isPending: isUpdating } = useUpdateProject(
    projectId || ""
  );

  const { createMemberNote, isPending } = useCreateMemberNote({
    id: id?.toString(),
  });
  const onOpenChange = () => {
    setIsOpen(!isOpen);
  };
  const onClose = () => {
    setIsOpen(false);
  };

  const handleDeleteFile = async () => {
    const teamMembers = project?.data?.teamMembers
      .filter((member) => member._id !== id)
      .map((member) => member.user._id);
    try {
      const result = await updateProject(
        { teamMembers },
        {
          onSuccess: () => {
            queryClient.refetchQueries({
              predicate: (query) =>
                (query.queryKey[0] as string).startsWith(
                  `/projects/${projectId}`
                ),
            });
            toast.success("Team member deleted successfully");
            onCloseDeleteModal();
          },
        }
      );
    } catch (error) {
      showErrorToast(error);
    }
  };
  const number = "+201121090068"

  return (
    <>
      <UniCard>
        <div>
          <div className="flex flex-col gap-4">
            <div className="flex justify-between">
              {/* Profile Section */}
              <div className="flex gap-4 ">
                <img
                  src={"/avatar.jpg"}
                  className="w-[84px] h-[84px] rounded-full"
                  alt={name}
                />
                <div className="flex flex-col gap-[11px]">
                  <h3
                    onClick={() => navigate(`team/members/${id}`)}
                    className="font-medium text-[#101010] leading-[18px] dark:text-white hover:scale-[0.98] transition-all hover:underline cursor-pointer"
                  >
                    {name}
                  </h3>
                  <p className="text-[#101010] leading-[18px] dark:text-gray-300">
                    {position}
                  </p>
                  <span
                    className={`rounded-lg text-sm leading-4 inline-flex items-center justify-center min-w-[76px] px-3 h-8 mt-1 ${status === "limited_access"
                      ? "bg-[#31941E26] dark:bg-green-900/30 text-[#31941E] dark:text-green-400"
                      : status === "admin_access"
                        ? "bg-[#F4433626] dark:bg-red-900/30 text-[#F44336] dark:text-red-400"
                        : status === "standard_access"
                          ? "bg-[#FF9E0E26] dark:bg-orange-900/30 text-[#FF9800] dark:text-orange-400"
                          : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                      }`}
                  >
                    {status}
                  </span>
                </div>
              </div>
              <Trash2
                onClick={onOpenDelete}
                className="w-6 h-6 text-danger-600 dark:text-danger-400 group-hover:scale-[1.1] transition-transform cursor-pointer"
              />
            </div>
            {/* Divider */}
            <div className="h-px bg-[#E4E5E7] dark:bg-gray-700 w-full mt-2"></div>

            {/* Actions */}
            <div className="flex justify-between items-center">
              <MakeCallBtn number={number} />
              <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors" onClick={() => setOpenSendEmail(true)}>
                <Mail className="w-6 h-6 text-primary-500 dark:text-primary-300" />
              </button>
              <button
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors flex items-center gap-1"
                onClick={onOpenChange}
              >
                <FileText className="w-6 h-6 text-primary-500 dark:text-primary-300" />
                <span className="text-[#808081] dark:text-gray-400">
                  {notesData.length || 0}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Send Email modal */}
        <SendEmailModal
          openSendEmail={openSendEmail}
          setOpenSendEmail={setOpenSendEmail}
          email={email}
        />

        <MemberNote
          isPending={isPending}
          position={position}
          name={name}
          memberId={id.toString()}
          projectId={projectId}
          notesData={notesData || []}
          isOpen={isOpen}
          onClose={onClose}
          onOpenChange={onOpenChange}
          onSubmit={async (data: { note: string }) => {
            try {
              await createMemberNote(data, {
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
                  //       `/team-members/${id}`
                  //     ),
                  // });
                },
              });
              toast.success("Note created successfully");
              // onClose();
            } catch (error) {
              showErrorToast(error);
            }
          }}
        />
      </UniCard>
      {isDeleteModalOpen && (
        <DeleteModal
          isOpen={isDeleteModalOpen}
          onClose={onCloseDeleteModal}
          onOpenChange={onOpenDeleteModalChange}
          deleteHandler={handleDeleteFile}
          isPending={isUpdating}
          deleteMessage={`Are You sure you want delete ${name}?`}
        />
      )}
    </>
  );
};

export default MemberCard;