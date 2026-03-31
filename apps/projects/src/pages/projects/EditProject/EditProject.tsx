import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import { projectInputs } from "@/lib/schemas/projectSchema";
import { useUploadMultiDocuments } from "@/lib/actions/upload.actions";
import { useUpdateProject, useProject } from "@/lib/actions/projects.actions";
import { useLocations } from "@/lib/actions/locations.actions";
import { useTeamMembers } from "@/lib/actions/teamMember.actions";
import { useMilestones } from "@/lib/actions/milestones.actions";
import { useTags } from "@/lib/actions/tags.actions";

import Container from "@rofodio/ui/container";
import HeaderSelect from "@rofodio/ui/header-select";
import ProjectForm from "@/components/client/Forms/ProjectForm/ProjectForm";
import { Step } from "@/types/milestone.type";
import { getUsers } from "@/lib/actions/users.actions";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
import { Project } from "@/types/project.type";
import { useGetContacts } from "@/lib/actions/contacts.actions";

// Document with name (for form) or title (for API)
interface ProjectDocument {
  url: string;
  type: string;
  size?: number;
  id?: string;
  name?: string;
  title?: string;
}

// Extend the Project type to include documents
type ProjectWithDocuments = Project & {
  documents?: ProjectDocument[];
};

interface ExtendedProjectInputs extends Omit<projectInputs, "files"> {
  files?: File[];
  existingFiles?: ProjectDocument[];
  steps?: Step[];
  documents?: ProjectDocument[];
}

function EditProject() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [steps, setSteps] = useState<Step[]>([]);
  const { uploadDocuments, isPending: isUploading } = useUploadMultiDocuments();
  const { updateProject, isPending: isUpdating } = useUpdateProject(id ?? "");
  const { data: project } = useProject(id ?? "");
  const { data: teamMembersData } = getUsers({ limit: 100, page: 0 });
  const { data: milestonesData } = useMilestones({});
  const { data: tagsData } = useTags({});
  const { data: contactData, isPending: isPendingContacts } = useGetContacts({
    page: 1,
    limit: 300,
    sort: "asc",
  });
  const contactOptions = contactData?.data.map((contact) => ({
    label: contact.name.first + " " + contact.name.last,
    value: contact._id,
  })) || [];
  // const { data: locationsData } = useLocations({ limit: 100, page: 0 });
  const [milestoneLoading, setMilestoneLoading] = useState(false);

  useEffect(() => {
    setSteps(project?.data?.milestone?.steps || []);
  }, [project?.data?.milestone]);

  const handleSubmit = async (data: ExtendedProjectInputs): Promise<void> => {
    try {
      // Upload new documents if any
      const newDocuments: ProjectDocument[] = [];
      if (data.files?.length) {
        const formData = new FormData();
        data.files.forEach((file) => {
          formData.append("document", file);
        });
        const response = await uploadDocuments(formData);
        if (response.data?.files?.length) {
          // Add uploaded files to newDocuments
          newDocuments.push(...response.data.files);
        }
      }

      // Transform existingFiles to have title instead of name
      const remainingDocuments = (data.existingFiles || []).map((doc) => {
        const { name, ...rest } = doc;
        return {
          ...rest,
          title: name,
        };
      });

      // Process milestone data
      const selectedMilestone = data.milestone
        ? milestonesData?.data?.find((ele: any) => ele._id === data.milestone)
        : undefined;

      const newMilestone = selectedMilestone
        ? {
          ...selectedMilestone,
          steps: data.steps || [],
        }
        : undefined;

      // Prepare update data without extra fields
      const updateData: Partial<ExtendedProjectInputs> = {
        ...data,
        documents: [...remainingDocuments, ...newDocuments],
        // @ts-ignore
        milestone: newMilestone || undefined,
      };
      delete updateData.existingFiles;
      delete updateData.files;

      // Update project with processed data
      await updateProject(updateData);

      toast.success("Project has been updated successfully");
      navigate(-1);
    } catch (error) {
      showErrorToast(error);
    }
  };

  // Early returns after hooks
  if (!id || !project) return null;

  // Cast project data to include documents
  const projectData = project.data as ProjectWithDocuments;

  return (
    <Container>
      <HeaderSelect title="Edit project" icon={Plus} buttonText="" />
      <ProjectForm
        steps={steps}
        setSteps={setSteps}
        setMilestoneLoading={setMilestoneLoading}
        initialValues={{
          milestone: project.data.milestone || "",
          contact: project.data.contact || "",
          location: project.data.location || "",
          name: project.data.name || "",
          type: project.data.type || "commercial",
          address: {
            line1: project.data.address?.line1 || "",
            line2: project.data.address?.line2 || "",
            zipCode: project.data.address?.zipCode || "",
            city: project.data.address?.city || "",
            state: project.data.address?.state || "",
            country: project.data.address?.country || "",
          },
          totalArea: project.data.totalArea || "",
          budget: project.data.budget || "0",
          startDate: project.data.startDate?.split("T")[0] || "",
          estimatedEndDate: project.data.estimatedEndDate?.split("T")[0] || "",
          description: project.data.description || "",
          projectManager: project.data.projectManager || "",
          teamMembers: project.data.teamMembers || [],
          tags: project.data.tags || [],
          documents: projectData.documents || [],
        }}
        onSubmit={handleSubmit as (data: projectInputs) => Promise<void>}
        isLoading={isUploading || isUpdating || milestoneLoading}
        teamMembersData={teamMembersData}
        milestonesData={milestonesData}
        tagsData={tagsData}
        // locationsData={locationsData}
        contactOptions={contactOptions}
        onCancel={() => navigate(-1)}
      />
    </Container>
  );
}

export default EditProject;