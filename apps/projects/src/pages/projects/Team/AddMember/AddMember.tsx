import Container from "@rofodio/ui/container";
import HeaderSelect from "@rofodio/ui/header-select";
import AddMemberForm from "./components/AddMemberForm";
import MemberList from "./components/MemberList";
import CardContainer from "@rofodio/ui/card-container";
import {
  useCreateTeamMember,
  TeamMemberInput,
} from "@/lib/actions/teamMember.actions";
import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { AddMemberFormData } from "@/lib/schemas/addMember.schema";
import {
  useProject,
  useAddProjectTeamMember,
} from "@/lib/actions/projects.actions";
import { useJobs } from "@/lib/actions/jobs.actions";
import { showErrorToast } from "@rofodio/ui/show-error-toast";

const AddMember = () => {
  const { id: project } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const job = searchParams.get("jobId");
  const { createTeamMember, isPending: isCreatePending } = useCreateTeamMember({
    projectId: project || "",
    jobId: job || "",
  });
  const { addTeamMember, isPending: isAddPending } = useAddProjectTeamMember(
    project || ""
  );
  const { data: projectData } = useProject(project || "");
  const { data: jobsData } = useJobs({
    projectId: project || "",
    enabled: !!project,
  });
  const [projectTeamMembers, setProjectTeamMembers] = useState<string[]>([]);

  const [user, setUser] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (projectData) {
      // @ts-ignore
      setProjectTeamMembers(
        projectData?.data?.teamMembers?.length > 0
          ? [
            ...projectData?.data?.teamMembers
              ?.map((member) => member?.user?._id)
              .filter((id): id is string => id !== undefined),
            projectData.data?.projectManager?.user?._id,
          ].filter((id): id is string => id !== undefined)
          : []
      );
    }
  }, [projectData]);
  const onSave = async (data: AddMemberFormData) => {
    if (!project || !user) return;
    try {
      const createData: TeamMemberInput = {
        position: data.position,
        accessLevel: data.accessLevel as
          | "standard_access"
          | "admin_access"
          | "limited_access",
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
        }),
        user: user,
        project: project,
        ...(job ? { job: job } : data.job ? { job: data.job } : {}),
      };

      if (job) {
        await createTeamMember(createData);
      } else {
        await addTeamMember(createData);
      }
      navigate(-1);
    } catch (error) {
      showErrorToast(error);
    }
  };

  return (
    <Container>
      <HeaderSelect title="Add New Member" showDropdown={false} buttonText="" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
        {/* Left Section: Member List */}
        <div className="md:col-span-1  h-fit md:h-auto lg:h-[100vh] overflow-y-auto">
          <CardContainer>
            <MemberList
              onUserSelect={setUser}
              projectTeamMembers={projectTeamMembers}
              showOnlyTeamMembers={!!job}
            />
          </CardContainer>
        </div>

        {/* Right Section: Add Member Form */}
        <div className="md:col-span-2 ">
          <AddMemberForm
            onSave={onSave}
            isPending={job ? isCreatePending : isAddPending}
            jobsData={jobsData}
            jobId={job}
          />
        </div>
      </div>
    </Container>
  );
};

export default AddMember;