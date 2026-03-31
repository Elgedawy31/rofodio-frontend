import Container from "@rofodio/ui/container";
import HeaderSelect from "@rofodio/ui/header-select";
import AddMemberForm from "../AddMember/components/AddMemberForm";
import MemberList from "../AddMember/components/MemberList";
import CardContainer from "@rofodio/ui/card-container";
import {
  useUpdateTeamMember,
  useTeamMember,
  TeamMemberInput,
} from "@/lib/actions/teamMember.actions";
import { useParams, useSearchParams } from "react-router-dom";
import { AddMemberFormData } from "@/lib/schemas/addMember.schema";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useJobs } from "@/lib/actions/jobs.actions";
import { useProject } from "@/lib/actions/projects.actions";
import { showErrorToast } from "@rofodio/ui/show-error-toast";

const MemberDetails = () => {
  const { id: project, memberId } = useParams<{
    id: string;
    memberId: string;
  }>();
  const [searchParams] = useSearchParams();
  const job = searchParams.get("jobId");
  const { updateTeamMember, isPending: isUpdating } = useUpdateTeamMember(
    memberId || "",
    project || "",
    job || ""
  );
  const { data: memberData, isPending: isLoading } = useTeamMember(
    memberId || ""
  );
  const { data: jobsData } = useJobs({
    projectId: project || "",
    enabled: !!project,
  });
  const { data: projectData } = useProject(project || "");

  const [userId, setUserId] = useState<string | null>(null);
  const [projectTeamMembers, setProjectTeamMembers] = useState<string[]>([]);

  const onSave = async (data: AddMemberFormData) => {
    if (!userId || !memberId) return;

    try {
      const updateData: Partial<TeamMemberInput> = {
        position: data.position,
        // @ts-ignore
        accessLevel: data.accessLevel,
        responsibilities: data.responsibilities.map((r) => {
          switch (r) {
            case "project_planning":
              return "project_planning";
            case "team_management":
              return "team_management";
            case "resource_allocation":
              return "resource_allocation";
            case "reporting":
              return "reporting";
            default:
              return "project_planning";
          }
        }) as (
          | "project_planning"
          | "team_management"
          | "resource_allocation"
          | "reporting"
        )[],
        user: userId,
        project: project,
        ...(job ? { job } : data.job ? { job: data.job } : {}),
      };
      await updateTeamMember(updateData);

      toast.success("Team member updated successfully");
    } catch (error) {
      showErrorToast(error);
    }
  };

  const formValues: AddMemberFormData = {
    // @ts-ignore
    job: memberData?.data?.teamMember?.job?._id || "",
    position: memberData?.data?.teamMember?.position || "",
    accessLevel: memberData?.data?.teamMember?.accessLevel || "standard_access",
    responsibilities: (
      memberData?.data?.teamMember?.responsibilities || []
    ).map((r) => {
      switch (r) {
        // @ts-ignore
        case "project_planning":
          return "project_planning";
        // @ts-ignore
        case "team_management":
          return "team_management";
        // @ts-ignore
        case "resource_allocation":
          return "resource_allocation";
        case "reporting":
          return "reporting";
        default:
          return "project_planning";
      }
    }) as (
      | "project_planning"
      | "team_management"
      | "resource_allocation"
      | "reporting"
    )[],
  };
  useEffect(() => {
    if (projectData) {
      // @ts-ignore
      setProjectTeamMembers(
        projectData?.data?.teamMembers?.map((member) => member?.user?._id) || []
      );
    }
  }, [projectData]);
  useEffect(() => {
    if (memberData?.data?.teamMember?.user) {
      setUserId(memberData?.data?.teamMember?.user?._id);
    }
  }, [memberData]);

  if (isLoading) {
    return <LoadingSpinner />;
  }
  return (
    <Container>
      <HeaderSelect title="Update Member" showDropdown={false} buttonText="" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
        {/* Left Section: Member List */}
        <div className="md:col-span-1 h-fit md:h-auto lg:h-[100vh] overflow-y-auto">
          <CardContainer>
            <MemberList
              onUserSelect={setUserId}
              projectTeamMembers={projectTeamMembers}
              defaultUserId={memberData?.data?.teamMember?.user?._id}
              showOnlyTeamMembers={!!job}
            />
          </CardContainer>
        </div>

        {/* Right Section: Update Member Form */}
        <div className="md:col-span-2">
          <AddMemberForm
            onSave={onSave}
            isPending={isUpdating}
            values={formValues}
            jobsData={jobsData}
            jobId={job}
          />
        </div>
      </div>
    </Container>
  );
};

export default MemberDetails;