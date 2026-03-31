import React, { useEffect, useRef, useState } from "react";
import { EllipsisVertical, MoreVertical, Plus, Trash2 } from "lucide-react";
import avatar from "/avatar.jpg";
import CardContainer from "@rofodio/ui/card-container";
import {
  Button,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
  useDisclosure,
} from "@heroui/react";
import DeleteModal from "@rofodio/ui/del-modal";
import { useNavigate, useParams } from "react-router-dom";
import AddModal from "@rofodio/ui/add-modal";
import JobMemberForm, { JobMemberFormRef } from "./JobMemberForm";
import { useProject } from "@/lib/actions/projects.actions";
import { useUpdateJob } from "@/lib/actions/jobs.actions";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
import { set } from "react-hook-form";
import toast from "react-hot-toast";
import UniCard from "@rofodio/ui/uni-card";
interface member {
  _id: string;
  position: string;
  avatarUrl: string;
  user: {
    fullName: string;
    name: {
      first: string;
      last: string;
    };
  };
}

const JobTeamMember = ({ teamMembers, teamManager }: { teamMembers: member[], teamManager: member }) => {
  const formRef = useRef<JobMemberFormRef>(null);

  const [open, setOpen] = useState(false);
  const { id, jobId } = useParams<{ id: string; jobId?: string }>();
  const [selectedMember, setSelectedMember] = useState<member | null>(null);
  const [members, setMembers] = useState<member[]>(teamMembers);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const {
    isOpen: isAddOpen,
    onOpen: onOpenAdd,
    onClose: onCloseAdd,
  } = useDisclosure();

  const navigate = useNavigate();

  const { updateJob, isPending: isUpdatingJob } = useUpdateJob(jobId);

  const { data: project, isPending } = useProject(id || "");

  const filteredMembers = project?.data?.teamMembers.filter(
    (member) =>
      !teamMembers.map((m) => m._id).includes(member._id) &&
      member._id !== project?.data?.projectManager?._id && member._id !== teamManager._id
  );
  const teamMemberOptions = filteredMembers?.map((member) => ({
    value: member._id,
    label: member.user?.fullName,
  }));

  useEffect(() => {
    setMembers(teamMembers);
  }, [teamMembers]);

  // submit form
  const handleSubmitForm = () => {
    formRef.current?.submitForm();
  };
  const handleSave = async (data: { teamMember: string }) => {
    const newTeamMembers = [
      ...teamMembers.map((member) => member._id),
      data.teamMember,
    ];
    try {
      await updateJob({
        teamMembers: newTeamMembers,
      });
      toast.success("Member added successfully");
      onCloseAdd();
    } catch (error) {
      showErrorToast(error);
    }
  };

  const handleDeleteMember = async () => {
    if (!selectedMember) return;
    const newMembers = teamMembers.filter(
      (member) => member._id !== selectedMember._id
    );
    try {
      await updateJob({
        teamMembers: newMembers.map((member) => member._id),
      });
      toast.success("Member deleted successfully");
      setIsDeleteOpen(false);
    } catch (error) {
      showErrorToast(error);
    }
  };
  return (
    <CardContainer className="overflow-y-scroll force-h-400 !p-4">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-medium text-primary-500 dark:text-primary-300">
          Team Members
        </h2>
        <button
          onClick={onOpenAdd}
          className="flex items-center justify-center bg-[#2646990F] dark:bg-gray-200 h-8 w-8 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full"
        >
          <Plus className="w-6 h-6 text-primary-700 dark:text-primary-300" />
        </button>
      </div>

      <div className="space-y-6">
        {members.map((member) => (
          <div
            key={member._id}
            className="flex items-center justify-between group"
          >
            <div className="flex items-center gap-4">
              <img
                src={member.avatarUrl || avatar}
                alt={member.user?.name?.first}
                className="w-[60px] h-[60px] rounded-full"
              />
              <div>
                <h3 className="font-medium text-[#101010] dark:text-white capitalize">
                  {member.user.fullName || "undefined"}{" "}
                  {/* {member?.user?.name?.last || "undefined"}{" "} */}
                </h3>
                <p className="text-[#808081]  dark:text-gray-400 capitalize">
                  {member.position}
                </p>
              </div>
            </div>
            {/* <Dropdown
              placement="bottom-end"
              classNames={{
                base: " rounded-1", // change arrow background
                content:
                  "bg-[#F6F8FC] dark:bg-gray-800 p-0 min-w-10 w-[120px] text-center",
              }}
            >
              <DropdownTrigger>
                <EllipsisVertical className="cursor-pointer" />
              </DropdownTrigger>
              <DropdownMenu aria-label="Static Actions">
                <DropdownItem
                  key="new"
                  classNames={
                    {
                      
                    }
                  }
                  onPress={() =>
                    navigate(
                      `/productivity/dashboard/projects/${id}/team/members/${
                        member._id
                      }${jobId ? `?jobId=${jobId}` : ""}`
                    )
                  }
                >
                  Edit
                </DropdownItem>
                <DropdownItem
                  key="delete"
                  className="text-danger"
                  color="danger"
                  onPress={() => {
                    setSelectedMember(member);
                    setIsDeleteOpen(true);
                  }}
                >
                  Delete
                </DropdownItem>
              </DropdownMenu>
            </Dropdown> */}
            <Trash2
              onClick={() => {
                setSelectedMember(member);
                setIsDeleteOpen(true);
              }}
              className="w-6 h-6 text-danger-600 dark:text-danger-400 hover:scale-[1.1] transition-transform cursor-pointer"
            />
          </div>
        ))}
      </div>
      {isAddOpen && teamMemberOptions && (
        <AddModal
          isOpen={isAddOpen}
          onClose={onCloseAdd}
          onSave={handleSubmitForm}
          title={`Add Member`}
          size="2xl"
          cancelButtonText="Cancel"
          isLoading={isUpdatingJob}
          hideFooter={teamMemberOptions && teamMemberOptions.length === 0}
        >
          <JobMemberForm
            ref={formRef}
            onSave={handleSave}
            teamMemberOptions={teamMemberOptions}
          />
        </AddModal>
      )}
      {isDeleteOpen && selectedMember && (
        <DeleteModal
          isOpen={isDeleteOpen}
          onOpenChange={() => setIsDeleteOpen(!isDeleteOpen)}
          onClose={() => {
            setIsDeleteOpen(false);
          }}
          deleteHandler={handleDeleteMember}
          isPending={isUpdatingJob}
          deleteMessage={`Are you sure you want to delete Member "${selectedMember?.user?.fullName} "?`}
        />
      )}
    </CardContainer>
  );
};

export default JobTeamMember;