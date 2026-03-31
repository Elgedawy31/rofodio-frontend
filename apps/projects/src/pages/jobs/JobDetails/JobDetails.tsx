import Container from "@rofodio/ui/container";
import HeaderSelect from "@rofodio/ui/header-select";
import { BriefcaseBusiness, MapPin, Save } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { useJob, useUpdateJob } from "@/lib/actions/jobs.actions";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import MainJobCard from "./components/MainJobCard";
import JobStats from "./components/JobStats";
import JobTabs from "./components/JobsTabs";

import { Step } from "@/types/milestone.type";
import MilestoneUsage, { MilestoneUsageRef } from "@/pages/ComponentTester/components/MilestoneUsage";
import { mainPath } from "@/types/constants";
import useHandleSteps from "@/hooks/useHandleSteps";
import toast from "react-hot-toast";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
import { Spinner } from "@heroui/react";

function JobsDetails() {
  const milestoneRef = useRef<MilestoneUsageRef>(null);
  const { jobId, id } = useParams<{ jobId: string; id: string }>();
  const { data: job, isPending: isLoading } = useJob(jobId || "");
  const navigate = useNavigate();
  const [steps, setSteps] = useState<Step[]>([]);

  const { updateJob, isPending: isUpdating } = useUpdateJob(jobId ?? "");
  const { handleUpdateSteps } = useHandleSteps();

  const handleSaveProject = async () => {
    try {
      if (!milestoneRef.current) return;
      const updatedSteps = await handleUpdateSteps(milestoneRef);

      const newMilestone = { ...job?.data?.milestone, steps: updatedSteps };
      await updateJob({
        milestone: newMilestone,
      })
      toast.success("Job's milestone updated successfully");
    } catch (error) {
      showErrorToast(error)
    }
  }

  const handleButtonClick = () => {
    navigate(`${mainPath}/${id}/jobs/new`);
  };

  useEffect(() => {
    if (job?.data?.milestone?.steps) {
      setSteps(job?.data?.milestone?.steps || []);
    }
  }, [job]);
  console.log(job?.data?.milestone?.steps, "sssssss")
  return (
    <Container>
      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <>
          <HeaderSelect
            title="Job"
            icon={BriefcaseBusiness}
            buttonText="Add Job"
            onButtonClick={handleButtonClick}
          />

          <div className="relative space-y-12">
            {job?.data?.milestone && steps?.length > 0 && <section>
              <div onClick={handleSaveProject} className="absolute top-4 right-4">
                {isUpdating ? <Spinner className="text-primary-600 dark:text-primary-400" size="sm" /> :
                  <Save className="text-primary-600 dark:text-primary-400 cursor-pointer" size={20} />
                }
              </div>
              <MilestoneUsage
                setSteps={setSteps}
                steps={steps}
                isEditable={false}
                ref={milestoneRef}
              />
            </section>}
            <section>{job?.data && <MainJobCard job={job?.data} />}</section>
            <section>
              <JobStats job={job?.data} />
            </section>
            <section>
              <JobTabs />
            </section>
          </div>
        </>
      )}
    </Container>
  );
}

export default JobsDetails;