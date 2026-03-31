import { useState } from "react";
import toast from "react-hot-toast";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
import { BriefcaseBusiness } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import { JobFormData } from "@/lib/schemas/job.schema";
import { useCreateJob } from "@/lib/actions/jobs.actions";
import { useUploadMultiDocuments } from "@/lib/actions/upload.actions";
import { useUploadMultiMedia } from "@/lib/actions/upload.actions";
import { useTags } from "@/lib/actions/tags.actions";
import { useMilestones } from "@/lib/actions/milestones.actions";

import Container from "@rofodio/ui/container";
import HeaderSelect from "@rofodio/ui/header-select";
import JobForm from "../components/JobForm";
import { useProject } from "@/lib/actions/projects.actions";
import { Project } from "@/types/project.type";
import { Step } from "@/types/milestone.type";
import { mainPath } from "@/types/constants";

// Document with name (for form) or title (for API)
interface JobDocument {
  url: string;
  type: string;
  size?: number;
  id?: string;
  name?: string;
  title?: string;
}

// Media with name (for form) or title (for API)
interface JobMedia {
  url: string;
  type: string;
  size?: number;
  id?: string;
  name?: string;
  title?: string;
}

// Extend JobFormData to include project
type ExtendedJobFormData = JobFormData & {
  files?: File[];
  existingFiles?: JobDocument[];
  mediaFiles?: File[];
  existingMedia?: JobMedia[];
  steps?: Step[];
  project: string;
};

// Props type for JobForm
// interface JobFormProps {
//   onSubmit: (data: ExtendedJobFormData) => Promise<void>;
//   isLoading: boolean;
//   teamMembersData: any[];
//   tagsData: any;
//   milestonesData: any;
//   steps: StepWithRequired[];
//   setSteps: (steps: Step[]) => void;
//   onCancel: () => void;
//   setMilestoneLoading: (loading: boolean) => void;
// }

function NewJob() {
  const navigate = useNavigate();
  const { uploadDocuments, isPending: isUploadingDocs } =
    useUploadMultiDocuments();
  const { uploadMultiMedia, isPending: isUploadingImages } =
    useUploadMultiMedia();
  const { id } = useParams<{ id: string }>();
  const { createJob, isPending: isCreating } = useCreateJob({ projectId: id });
  const { data: project } = useProject(id || "");
  const [milestoneLoading, setMilestoneLoading] = useState(false);

  const { data: tagsData } = useTags({});
  const { data: milestonesData } = useMilestones({});
  const [steps, setSteps] = useState<Step[]>([]);

  const handleSubmit = async (
    formData: Omit<ExtendedJobFormData, "project">
  ) => {
    try {
      // Upload new documents if any
      const newDocuments: JobDocument[] = [];
      if (formData.files?.length) {
        const docFormData = new FormData();
        formData.files.forEach((file: File) => {
          docFormData.append("document", file);
        });
        const response = await uploadDocuments(docFormData);
        if (response.data?.files?.length) {
          // Add uploaded files to newDocuments
          newDocuments.push(...response.data.files);
        }
      }

      // Transform existingFiles to have title instead of name
      const remainingDocuments = (formData.existingFiles || []).map(
        (doc: JobDocument) => {
          const { name, ...rest } = doc;
          return {
            ...rest,
            title: name,
          };
        }
      );

      // Upload new media if any
      const newMedia: JobMedia[] = [];
      if (formData.mediaFiles?.length) {
        const mediaFormData = new FormData();
        formData.mediaFiles.forEach((file: File) => {
          mediaFormData.append("image", file);
        });
        const responseM = await uploadMultiMedia(mediaFormData);
        if (responseM.data?.files?.length) {
          // Add uploaded files to newDocuments
          // @ts-ignore
          newMedia.push(...responseM.data.files);
        }
      }

      // Transform existingMedia to have title instead of name
      const remainingMedia = (formData.existingMedia || []).map(
        (media: JobMedia) => {
          const { name, ...rest } = media;
          return {
            ...rest,
            title: name,
          };
        }
      );

      const selectedMilestone = formData.milestone
        ? milestonesData?.data?.find(
          (ele: any) => ele._id === formData.milestone
        )
        : undefined;

      const newMilestone = selectedMilestone
        ? {
          ...selectedMilestone,
          steps: formData.steps || [],
        }
        : undefined;

      // Extract URLs from documents and media
      const documentUrls = [...remainingDocuments, ...newDocuments];
      const mediaUrls = [...remainingMedia, ...newMedia];

      // Create job with processed data
      const jobData: ExtendedJobFormData = {
        ...formData,
        //@ts-ignore
        documents: documentUrls,
        media: mediaUrls,
        project: id || "",
        //@ts-ignore
        milestone: newMilestone || undefined,
      };
      const res = await createJob(jobData);
      toast.success("Job has been created successfully");
      navigate(`${mainPath}/${id}/jobs/${res.data._id}`);
    } catch (error) {
      showErrorToast(error);
    }
  };

  return (
    <Container>
      <HeaderSelect
        icon={BriefcaseBusiness}
        title="New Job"
        showDropdown={false}
        buttonText=""
      />

      {project?.data._id && (
        <JobForm
          setMilestoneLoading={setMilestoneLoading}
          onSubmit={handleSubmit}
          isLoading={
            isUploadingDocs ||
            isUploadingImages ||
            isCreating ||
            milestoneLoading
          }
          project={project?.data as Project}
          teamMembersData={project?.data?.teamMembers || []}
          tagsData={tagsData}
          milestonesData={milestonesData}
          steps={steps}
          setSteps={setSteps}
          onCancel={() => navigate(-1)}
        />
      )}
    </Container>
  );
}

export default NewJob;