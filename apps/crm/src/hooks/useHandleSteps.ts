import { useUploadMedia } from "@/lib/actions/upload.actions";
import { Step, StepImg } from "@/types/milestone.type";

const useHandleSteps = () => {
  const { uploadMedia, isPending: isUploading } = useUploadMedia();

  const handleUpdateSteps = async (
    milestoneRef: React.RefObject<{
      getStepsData: () => FormData;
    }>
  ) => {
    const formData = milestoneRef.current!.getStepsData();
    const stepsData = JSON.parse(formData.get("steps") as string);
    // console.log({ stepsData });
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
        // console.log({ imageFormData: imageFormData.get("image"), formValue });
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
        return { ...step, image: newImageUrl };
      }
      return step;
    });

    return updatedSteps;
  };

  return {
    handleUpdateSteps,
    isUploading,
  };
};

export default useHandleSteps;
