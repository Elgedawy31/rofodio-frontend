import Container from "@rofodio/ui/container";
import HeaderSelect from "@rofodio/ui/header-select";
import { MapPin, Save } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { useProject, useUpdateProject } from "@/lib/actions/projects.actions";
import MainProjectCard from "./components/MainProjectCard";
import ProjectTabs from "./components/ProjectTabs";
import MilestoneUsage, { MilestoneUsageRef } from "@/pages/ComponentTester/components/MilestoneUsage";
import { Step } from "@/types/milestone.type";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
import useHandleSteps from "@/hooks/useHandleSteps";
import toast from "react-hot-toast";
import { Spinner } from "@heroui/react";
// Example steps with icons

function ProjectsDetails() {
  const milestoneRef = useRef<MilestoneUsageRef>(null);
  const { id } = useParams<{ id: string }>();
  const { data: project, isPending: isLoading } = useProject(id || "");
  const [steps, setSteps] = useState<Step[]>([]);
  const navigate = useNavigate();
  const handleButtonClick = () => {
    navigate("jobs/new");
  };

  const { updateProject, isPending: isUpdating } = useUpdateProject(id ?? "");
  const { handleUpdateSteps } = useHandleSteps();

  const handleSaveProject = async () => {
    try {
      if (!milestoneRef.current) return;
      const updatedSteps = await handleUpdateSteps(milestoneRef);

      const newMilestone = { ...project?.data?.milestone, steps: updatedSteps };
      await updateProject({
        milestone: newMilestone,
      })
      toast.success("Project's milestone updated successfully");
    } catch (error) {
      showErrorToast(error)
    }
  }
  useEffect(() => {
    if (project) {
      setSteps(project?.data?.milestone?.steps || []);
    }
  }, [project]);

  if (isLoading || !project) {
    return <LoadingSpinner />;
  }
  return (
    <Container>
      <HeaderSelect
        title="Project"
        icon={MapPin}
        count={project?.data?.jobs?.length || 0}
        countSuffix="Jobs"
        buttonText="Add Job"
        onButtonClick={handleButtonClick}
      />

      <div className="relative space-y-12">
        {project?.data?.milestone && steps?.length > 0 && <section>
          <div onClick={handleSaveProject} className="absolute top-4 right-4">
            {isUpdating ? <Spinner className="text-primary-600 dark:text-primary-400" size="sm" /> :
              <Save className="text-primary-600 dark:text-primary-400 cursor-pointer" size={20} />
            }

          </div>
          <MilestoneUsage
            steps={steps}
            setSteps={setSteps}
            isEditable={false}
            ref={milestoneRef}
          />
        </section>}
        <section>
          <MainProjectCard project={project?.data} />
        </section>
        <section>
          <ProjectTabs />
        </section>
      </div>
    </Container>
  );
}

export default ProjectsDetails;