import React, { useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Checkbox } from "@heroui/react";
import { FaTrash } from "react-icons/fa";

import UniTextInput from "../../inputs/UniTextInput"
import UniColorInput from "../../inputs/UniColorInput";
import UniIconInput from "../../inputs/UniIconInput";
import UniCircleUpload, {
  CircleFile,
} from "../../UniUploadDoc/UniCircleUpload";
import MilestoneSwitch from "../../milestoneSwitch/MilestoneSwitch";

import { stepInputs, stepSchema } from "../../../UiTypes";


export interface StepImg {
  url: string;
  name: string;
  size: number;
}

export interface Step {
  id?: string;
  order: number;
  label: string;
  optional?: boolean;
  style: {
    icon: string;
    bgColor: string;
    color: string;
  };
  flagToAdd?: string;
  flagToRemove?: string;
  tagToAdd?: string;
  tagToRemove?: string;
  completed?: boolean;
  // UI-specific fields (not in schema but needed for display)
  shortName?: string;
  image?: StepImg | null;
  date?: string;
  activeView?: "image" | "icon";
}

interface StepDetailsFormProps {
  step: Step;
  onUpdate: (
    updatedStep: Step | null,
    imageFile?: File,
    closeModal?: boolean
  ) => void;
}

const StepDetailsForm: React.FC<StepDetailsFormProps> = ({
  step,
  onUpdate,
}) => {
  const [imageFile, setImageFile] = useState<CircleFile | null>(
    step.image ? ({ preview: step.image.url } as CircleFile) : null
  );
  const [isImageView, setIsImageView] = useState<boolean>(
    step.activeView === "image"
  );

  const {
    watch,
    formState: { errors },
  } = useForm<stepInputs>({
    resolver: zodResolver(stepSchema),
    defaultValues: {
      label: step.label,
      // @ts-ignore
      image: step.image?.url || "",
      style: {
        bgColor: step.style.bgColor,
        color: step.style.color,
        icon: step.style.icon,
      },
    },
  });

  const handleImageChange = async (file: CircleFile | null) => {
    setImageFile(file);
    if (file && !watch("style.icon")) {
      setIsImageView(true);
    }

    if (file?.file) {
      // Convert to base64 for preview
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        onUpdate(
          {
            ...step,
            image: { url: base64String, name: "", size: 0 },
            activeView: "image",
          },
          file.file,
          false
        );
      };
      reader.readAsDataURL(file.file);
    } else {
      onUpdate(
        {
          ...step,
          // @ts-ignore
          image: null,
          activeView: file ? "image" : step.activeView,
        },
        undefined,
        false
      );
    }
  };

  // Cleanup blob URLs when component unmounts
  useEffect(() => {
    return () => {
      if (step.image?.url && step.image?.url.startsWith("blob:")) {
        URL.revokeObjectURL(step.image.url);
      }
    };
  }, [step.image]);

  const handleChange = (field: string, value: string) => {
    if (field in step.style) {
      onUpdate(
        {
          ...step,
          style: {
            ...step.style,
            [field]: value,
          },
          activeView: isImageView ? "image" : "icon",
        },
        undefined,
        false
      );
    } else {
      onUpdate(
        {
          ...step,
          [field]: value,
          activeView: isImageView ? "image" : "icon",
        },
        undefined,
        false
      );
    }
  };

  const handleDelete = () => {
    onUpdate(null, undefined, true);
  };

  return (
    <div>
      <form>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col items-center gap-4">
            <div className="flex-center gap-2 w-full">
              <div className="w-full flex items-center justify-between p-3 rounded-lg bg-default-100">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-2 h-2 rounded-full ${step.completed ? "bg-success-500" : "bg-default-300"
                      }`}
                  />
                  <span className="text-sm font-medium">Status</span>
                </div>
                <Checkbox
                  isSelected={step.completed}
                  onValueChange={(isSelected) => {
                    onUpdate(
                      {
                        ...step,
                        completed: isSelected,
                      },
                      undefined,
                      false
                    );
                  }}
                  size="md"
                  color="success"
                  className="inline-flex items-center"
                  classNames={{
                    label: "text-sm font-medium text-default-700",
                  }}
                >
                  Complete
                </Checkbox>
              </div>
              <div
                className="cursor-pointer text-red-600 hover:text-red-800 transition-transform transform hover:scale-110"
                onClick={handleDelete}
              >
                <FaTrash className="w-3 h-3" />
              </div>
            </div>
            <UniCircleUpload
              label=""
              size="sm"
              value={imageFile?.preview}
              onChange={handleImageChange}
              isRequired={!watch("style.icon")}
              helperText=""
            />
            <UniTextInput
              type="text"
              label="Label"
              placeholder="Milestone Label"
              labelPlacement="outside"
              isRequired
              isInvalid={!!errors.label}
              errorMessage={errors.label?.message}
              value={step.label}
              onChange={(e) => handleChange("label", e.target.value)}
            />
            <UniIconInput
              label="Icon"
              isRequired={!imageFile}
              isInvalid={!!errors.style?.icon}
              errorMessage={errors.style?.icon?.message}
              value={step.style.icon}
              onChange={(e) => handleChange("icon", e.target.value)}
              placeholder="Select an icon from the library"
              helperText="Click the button to browse and select an icon from various libraries"
            />
            <div className="grid grid-cols-2 gap-4 w-full">
              <UniColorInput
                label="Background Color"
                placeholder="Enter Background Color"
                value={step.style.bgColor}
                onChange={(e) => handleChange("bgColor", e.target.value)}
                isInvalid={!!errors.style?.bgColor}
                errorMessage={errors.style?.bgColor?.message}
              />
              <UniColorInput
                label="Font Color"
                isRequired
                value={step.style.color}
                onChange={(e) => handleChange("color", e.target.value)}
                isInvalid={!!errors.style?.color}
                errorMessage={errors.style?.color?.message}
              />
            </div>
          </div>
        </div>
      </form>
      {watch("style.icon") && imageFile && (
        <div className="mt-6 p-4 rounded-lg bg-content1 border border-default-200">
          <MilestoneSwitch
            isImageView={isImageView}
            setIsImageView={(value) => {
              setIsImageView(value);
              onUpdate(
                {
                  ...step,
                  activeView: value ? "image" : "icon",
                },
                undefined,
                false
              );
            }}
          />
        </div>
      )}
    </div>
  );
};

export default StepDetailsForm;
