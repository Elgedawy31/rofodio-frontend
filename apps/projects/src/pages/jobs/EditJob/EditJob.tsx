import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { BriefcaseBusiness } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import { JobFormData } from "@/lib/schemas/job.schema";
import { useUpdateJob, useJob } from "@/lib/actions/jobs.actions";
import { useUploadMultiDocuments } from "@/lib/actions/upload.actions";
import { useTags } from "@/lib/actions/tags.actions";
import { useMilestones } from "@/lib/actions/milestones.actions";
import { Step } from "@/types/milestone.type";

import Container from "@rofodio/ui/container";
import HeaderSelect from "@rofodio/ui/header-select";
import JobForm from "../components/JobForm";
import { useUploadMultiMedia } from "@/lib/actions/upload.actions";
import { useProject } from "@/lib/actions/projects.actions";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
import { Project } from "@/types/project.type";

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

interface ExtendedJobFormData extends JobFormData {
  files?: File[];
  existingFiles?: JobDocument[];
  mediaFiles?: File[];
  existingMedia?: JobMedia[];
  steps: Step[];
}

function EditJob() {
  const navigate = useNavigate();
  const { uploadDocuments, isPending: isUploading } = useUploadMultiDocuments();
  const { id, jobId } = useParams<{ id: string; jobId: string }>();
  const { uploadMultiMedia, isPending: isUploadingImages } =
    useUploadMultiMedia();

  const { data: job } = useJob(jobId || "");
  const { updateJob, isPending: isUpdating } = useUpdateJob(jobId, id);
  const [milestoneLoading, setMilestoneLoading] = useState(false);

  const { data: project } = useProject(id || "");

  const { data: tagsData } = useTags({});
  const { data: milestonesData } = useMilestones({});
  const [steps, setSteps] = useState<Step[]>([]);

  const handleSubmit = async (data: ExtendedJobFormData) => {
    try {
      // Upload new documents if any
      const newDocuments: JobDocument[] = [];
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

      // Upload new media if any
      const newMedia: JobMedia[] = [];
      if (data.mediaFiles?.length) {
        const formData = new FormData();
        data.mediaFiles.forEach((file) => {
          formData.append("image", file);
        });
        const response = await uploadMultiMedia(formData);
        if (response.data?.files?.length) {
          // Add uploaded files to newMedia
          newMedia.push(
            ...response.data.files.map((file: any) => ({
              ...file,
              type: file.type || "defaultType", // Replace 'defaultType' with the appropriate type if needed
            }))
          );
        }
      }

      // Transform existingMedia to have title instead of name
      const remainingMedia = (data.existingMedia || []).map((media) => {
        const { name, ...rest } = media;
        return {
          ...rest,
          title: name,
        };
      });
      const selectedMilestone = data?.milestone
        ? milestonesData?.data?.find((ele: any) => ele._id === data.milestone)
        : undefined;

      const newMilestone = selectedMilestone
        ? {
          ...selectedMilestone,
          steps: data.steps || [],
        }
        : undefined;

      // Update job with processed data
      await updateJob({
        ...data,
        // @ts-ignore
        documents: [...remainingDocuments, ...newDocuments],
        // @ts-ignore
        media: [...remainingMedia, ...newMedia],
        project: id,
        milestone: newMilestone,
      });

      toast.success("Job has been updated successfully");
      navigate(-1);
    } catch (error) {
      showErrorToast(error);
    }
  };
  useEffect(() => {
    // @ts-ignore
    setSteps(job?.data?.milestone?.steps || []);
  }, [job?.data?.milestone]);

  if (!job) {
    return null;
  }

  return (
    <Container>
      <HeaderSelect
        icon={BriefcaseBusiness}
        title="Job Details"
        showDropdown={false}
        buttonText=""
      />

      {project?.data._id && (
        <JobForm
          setMilestoneLoading={setMilestoneLoading}
          // @ts-ignore
          onSubmit={handleSubmit}
          isLoading={
            isUploading || isUpdating || isUploadingImages || milestoneLoading
          }
          teamMembersData={project?.data?.teamMembers || []}
          project={project?.data as Project}
          tagsData={tagsData}
          milestonesData={milestonesData}
          steps={steps}
          setSteps={setSteps}
          onCancel={() => navigate(-1)}
          initialValues={{
            milestone: job?.data?.milestone || "",
            title: job?.data?.title || "",
            startDate: job?.data?.startDate?.split("T")[0] || "",
            estimatedEndDate: job?.data?.estimatedEndDate?.split("T")[0] || "",
            description: job?.data?.description || "",
            budget: job?.data?.budget || "",
            teamManager: job?.data?.teamManager || "",
            teamMembers: job?.data?.teamMembers || [],
            tags: job?.data?.tags || [],
            documents: job?.data?.documents || [],
            media: job?.data?.media || [],
          }}
        />
      )}
    </Container>
  );
}

export default EditJob;