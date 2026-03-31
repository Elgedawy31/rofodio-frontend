import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { projectInputs } from "@/lib/schemas/projectSchema";
import { useUploadMultiDocuments } from "@/lib/actions/upload.actions";
import { useCreateProject } from "@/lib/actions/projects.actions";
import { useLocations } from "@/lib/actions/locations.actions";
import { useMilestones } from "@/lib/actions/milestones.actions";
import { useTags } from "@/lib/actions/tags.actions";

import Container from "@rofodio/ui/container";
import HeaderSelect from "@rofodio/ui/header-select";
import ProjectForm from "@/components/client/Forms/ProjectForm/ProjectForm";
import { Step } from "@/types/milestone.type";
import { getUsers } from "@/lib/actions/users.actions";
import { ErrorResponse, showErrorToast } from "@rofodio/ui/show-error-toast";
import { useGetContacts } from "@/lib/actions/contacts.actions";

// Document type for form handling
interface ProjectDocument {
  url: string;
  type: string;
  size?: number;
  id?: string;
  name?: string;
  title?: string;
}

// Extend projectInputs to include steps and files
interface ExtendedProjectInputs extends Omit<projectInputs, "files"> {
  files?: File[];
  existingFiles?: ProjectDocument[];
  steps?: Step[];
}

function NewProject() {
  const navigate = useNavigate();
  const { uploadDocuments, isPending: isUploading } = useUploadMultiDocuments();
  const { createProject, isPending: isCreating, error } = useCreateProject();
  const { data: teamMembersData } = getUsers({ limit: 100, page: 0 });
  const { data: milestonesData } = useMilestones({});
  const { data: tagsData } = useTags({});
  const { data: contactData, isPending: isPendingContacts } = useGetContacts({
    page: 1,
    limit: 300,
    sort: "asc",
  });
  const contactOptions = contactData?.data.map((contact) => ({
    value: contact._id,
    label: contact.name.first + " " + contact.name.last,
  })) || [];
  // const { data: locationsData } = useLocations({ limit: 100, page: 0 });
  const [steps, setSteps] = useState<Step[]>([]);
  const [milestoneLoading, setMilestoneLoading] = useState(false);

  const handleSubmit = async (formData: projectInputs) => {
    try {
      // Cast to ExtendedProjectInputs to handle files properly
      const data = formData as unknown as ExtendedProjectInputs;

      // Upload new documents if any
      const newDocuments = [];
      if (data.files?.length) {
        const formData = new FormData();
        data.files.forEach((file) => {
          formData.append("document", file);
        });
        const response = await uploadDocuments(formData);
        if (response.data?.files?.length) {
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

      const selectedMilestone = data.milestone
        ? milestonesData?.data?.find((ele: any) => ele._id === data.milestone)
        : undefined;

      const newMilestone = selectedMilestone
        ? {
          ...selectedMilestone,
          steps: data.steps || [],
        }
        : undefined;

      // Create project with processed data
      const projectData = {
        ...data,
        documents: [...remainingDocuments, ...newDocuments],
        milestone: newMilestone || undefined,
        steps: data.steps || [],
      };

      // Remove extra fields not in projectInputs
      delete (projectData as any).files;
      delete (projectData as any).existingFiles;

      await createProject(projectData as any);

      toast.success("Project has been created successfully");
      navigate(-1);
    } catch (error) {
      console.log({ error })
    }
  };


  return (
    <Container>
      <HeaderSelect title="New project" icon={Plus} buttonText="" />
      <ProjectForm
        steps={steps}
        setSteps={setSteps}
        setMilestoneLoading={setMilestoneLoading}
        initialValues={{
          documents: [],
          milestone: "",
          location: "",
          name: "",
          type: "commercial",
          address: {
            line1: "",
            line2: "",
            zipCode: "",
            city: "",
            state: "",
            country: "USA",
          },
          totalArea: "",
          budget: "",
          startDate: "",
          estimatedEndDate: "",
          description: "",
          projectManager: "",
          teamMembers: [],
          tags: [],
        }}
        onSubmit={handleSubmit}
        isLoading={isUploading || isCreating || milestoneLoading}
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

export default NewProject;