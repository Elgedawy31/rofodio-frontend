import { useState, useRef } from "react";
import { Button } from "@heroui/react";
import CardContainer from "@rofodio/ui/card-container";
import UniCard from "@rofodio/ui/uni-card";
import MultiSelectUsage from "./components/MultiSelectUsage";
import TypographyUsage from "./components/TypographyUsage";
import MilestoneUsage, { MilestoneUsageRef } from "./components/MilestoneUsage";
import InputsUsage from "./components/InputsUsage";
import UploadUsage from "./components/UploadUsage";
import { Step, StepImg } from "@/types/milestone.type";
import { toast } from "react-hot-toast";
import { useUploadMedia } from "@/lib/actions/upload.actions";
import PaginationUsage from "./components/PaginationUsage";
import { genID } from "@/utils/general";
import SkeletonUsage from "./components/SkeletonUsage";
import { showErrorToast } from "@rofodio/ui/show-error-toast";

function ComponentTester() {
  const [steps, setSteps] = useState<Step[]>([
    {
      id: genID(),
      order: 0,
      label: "Requirements Gathering",
      shortName: "Req",
      style: {
        icon: "FaCheckDouble",
        bgColor: "#F5A623",
        color: "#ffffff",
      },
      optional: false,
      completed: false,
      date: "01/15/2024",
      image: {
        url: "https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
        name: "requirements-gathering.jpg",
        size: 1024000,
      },
    },
    {
      id: genID(),
      order: 1,
      label: "Project Initiation",
      shortName: "Init",
      style: {
        icon: "FaCheckDouble",
        bgColor: "#4A90E2",
        color: "#ffffff",
      },
      optional: false,
      completed: false,
      date: "01/01/2024",
      image: {
        url: "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
        name: "project-initiation.jpg",
        size: 1048576,
      },
    },
    {
      id: genID(),
      order: 2,
      label: "Design Phase",
      shortName: "Design",
      style: {
        icon: "FaCheckDouble",
        bgColor: "#7ED321",
        color: "#ffffff",
      },
      optional: false,
      completed: false,
      date: "02/01/2024",
      image: {
        url: "https://images.unsplash.com/photo-1587440871875-191322ee64b0?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1471&q=80",
        name: "design-phase.jpg",
        size: 2097152,
      },
    },
    {
      id: genID(),
      order: 3,
      label: "Development Start",
      shortName: "Dev",
      style: {
        icon: "FaCheckDouble",
        bgColor: "#BD10E0",
        color: "#ffffff",
      },
      optional: false,
      completed: false,
      date: "02/15/2024",
      image: {
        url: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1469&q=80",
        name: "development-start.jpg",
        size: 1572864,
      },
    },
    {
      id: genID(),
      order: 4,
      label: "Frontend Development",
      shortName: "Front",
      style: {
        icon: "FaCheckDouble",
        bgColor: "#9013FE",
        color: "#ffffff",
      },
      optional: false,
      completed: false,
      date: "03/01/2024",
      image: {
        url: "https://images.unsplash.com/photo-1567602901358-5ba00815eb15?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
        name: "frontend-development.jpg",
        size: 1835008,
      },
    },
    {
      id: genID(),
      order: 5,
      label: "Backend Development",
      shortName: "Back",
      style: {
        icon: "FaCheckDouble",
        bgColor: "#50E3C2",
        color: "#ffffff",
      },
      optional: false,
      completed: false,
      date: "03/15/2024",
      image: {
        url: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1534&q=80",
        name: "backend-development.jpg",
        size: 1310720,
      },
    },
    {
      id: genID(),
      order: 6,
      label: "Integration",
      shortName: "Int",
      style: {
        icon: "FaCheckDouble",
        bgColor: "#FF5733",
        color: "#ffffff",
      },
      optional: false,
      completed: false,
      date: "04/01/2024",
      image: {
        url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
        name: "integration.jpg",
        size: 1966080,
      },
    },
    {
      id: genID(),
      order: 7,
      label: "Testing Phase",
      shortName: "Test",
      style: {
        icon: "FaCheckDouble",
        bgColor: "#4CAF50",
        color: "#ffffff",
      },
      optional: false,
      completed: false,
      date: "04/15/2024",
      image: {
        url: "https://images.unsplash.com/photo-1562577309-4932fdd64cd1?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1474&q=80",
        name: "testing-phase.jpg",
        size: 1703936,
      },
    },
    {
      id: genID(),
      order: 8,
      label: "User Acceptance",
      shortName: "UAT",
      style: {
        icon: "FaCheckDouble",
        bgColor: "#FF9800",
        color: "#ffffff",
      },
      optional: false,
      completed: false,
      date: "05/01/2024",
      image: {
        url: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
        name: "user-acceptance.jpg",
        size: 2359296,
      },
    },
    {
      id: genID(),
      order: 9,
      label: "Deployment",
      shortName: "Deploy",
      style: {
        icon: "FaCheckDouble",
        bgColor: "#E91E63",
        color: "#ffffff",
      },
      optional: false,
      completed: false,
      date: "05/15/2024",
      image: {
        url: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1472&q=80",
        name: "deployment.jpg",
        size: 1441792,
      },
    },
  ]);

  const milestoneRef = useRef<MilestoneUsageRef>(null);
  const { uploadMedia, isPending: isUploading } = useUploadMedia();

  const handleSave = async () => {
    if (!milestoneRef.current) return;

    try {
      const formData = milestoneRef.current.getStepsData();
      const stepsData = JSON.parse(formData.get("steps") as string);

      // Create a map to store step ID to URL mapping
      const stepUrlMap = new Map<string, StepImg>();

      // Upload images in parallel
      const uploadPromises = Array.from(formData.entries())
        .filter(([key]) => key.endsWith("_image"))
        .map(async ([key]) => {
          const formValue = formData.get(key);
          if (!formValue || !(formValue instanceof File)) return;

          const stepId = key.split("_")[0]; // Get the step ID from the form key
          const imageFormData = new FormData();
          imageFormData.append("image", formValue);

          const response = await uploadMedia(imageFormData);
          if (response.error || !response.data?.url) {
            throw new Error(response.message || "Failed to upload image");
          }

          // Store the URL with the step ID
          stepUrlMap.set(stepId, response.data);
        });

      await Promise.all(uploadPromises);

      // Update steps with new image URLs
      const updatedSteps = stepsData.map((step: Step) => {
        const newImageUrl = step.id && stepUrlMap.get(step.id.toString());
        if (newImageUrl) {
          // console.log(
          //   `Updating step ${step.id} with new image URL:`,
          //   newImageUrl
          // );
          return { ...step, image: newImageUrl };
        }
        return step;
      });

      // console.log("All steps after update:", updatedSteps);
      setSteps(updatedSteps);
      toast.success("Steps and images saved successfully");
    } catch (error) {
      console.error("Error saving steps:", error);
      showErrorToast("Failed to save steps and images");
    }
  };
  // console.log({ steps });
  return (
    <div className="p-8 space-y-8">
      {/* Skeleton usage */}
      <section>
        <h2 className="text-xl font-semibold mb-4">Skeleton Usage</h2>
        <CardContainer>
          <UniCard>
            <SkeletonUsage />
          </UniCard>
        </CardContainer>
      </section>
    </div>
  );
}

export default ComponentTester;