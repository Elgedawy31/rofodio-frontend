import React, { useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@heroui/button";
import {
  Card,
  CardBody,
  Checkbox,
  Radio,
  RadioGroup,
  User as NextUIUser,
} from "@heroui/react";
import { User } from "@/types/user.type";
import { useForm, Controller } from "react-hook-form";
import UniTextInput from "@rofodio/ui/uni-text-input"
import {
  AddMemberSchema,
  type AddMemberFormData,
} from "@/lib/schemas/addMember.schema";
import CardContainer from "@rofodio/ui/card-container";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
import toast from "react-hot-toast";

function AddMemberForm({
  onSave,
  values,
  isPending: isPending,
  jobsData,
  jobId,
}: {
  onSave: (data: AddMemberFormData) => void;
  values?: AddMemberFormData;
  isPending?: boolean;
  jobsData?: any;
  jobId?: string | null;
}) {
  const [jobOptions, setJobOptions] = useState<any[]>([]);

  useEffect(() => {
    if (jobsData) {
      const jobs = jobsData.data;
      const jobOpts = jobs.map((job: any) => ({
        value: job._id,
        label: job?.title,
      }));
      setJobOptions(jobOpts);
    }
  }, [jobsData]);

  const form = useForm<AddMemberFormData>({
    resolver: zodResolver(AddMemberSchema),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      job: jobId || values?.job || "",
      position: values?.position || "",
      accessLevel: values?.accessLevel || "",
      responsibilities: values?.responsibilities || [],
    },
  });

  const handleSubmit = (data: AddMemberFormData) => {
    onSave?.(data);
  };
  return (
    <div>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6 ">
        <CardContainer>
          <div className="bg-transparent">
            <div className="space-y-10">
              <h1 className="font-medium mb-4 text-xl text-[#101010] dark:text-white">
                Role Information
              </h1>
              <UniTextInput
                type="text"
                label="Position"
                labelPlacement="outside"
                placeholder="Enter Position"
                isInvalid={!!form.formState.errors.position}
                errorMessage={form.formState.errors.position?.message}
                {...form.register("position")}
              />
            </div>
            {!jobId && (
              <div className="space-y-2 pt-3">
                <Controller
                  name="job"
                  control={form.control}
                  render={({ field }) => (
                    <UniTextInput
                      type="select"
                      label="Select Job"
                      labelPlacement="outside"
                      placeholder="Select Job (Optional)"
                      isInvalid={!!form.formState.errors.job}
                      errorMessage={form.formState.errors.job?.message}
                      options={jobOptions}
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </div>
            )}
            <div className="space-y-2 flex flex-col mt-8">
              <h1 className="font-medium mb-4 text-xl text-[#101010] dark:text-white">
                Access Level
              </h1>
              {/* Access Level Checkboxes */}

              <Controller
                name="accessLevel"
                control={form.control}
                render={({ field }) => (
                  <RadioGroup
                    aria-label="Select Access Level"
                    color="warning"
                    value={field.value} // Bind the current value from react-hook-form
                    onChange={field.onChange} // Update react-hook-form value on change
                  >
                    <Radio
                      value="standard_access"
                      description="Basic project access and collaboration features"
                    >
                      Standard Access
                    </Radio>
                    <Radio
                      value="admin_access"
                      description="Full project management and team administration"
                    >
                      Admin Access
                    </Radio>
                    <Radio
                      value="limited_access"
                      description="View-only access to specific project areas"
                    >
                      Limited Access
                    </Radio>
                  </RadioGroup>
                )}
              />
              {form.formState.errors.accessLevel && (
                <p className="text-red-500 text-sm">
                  {form.formState.errors.accessLevel.message}
                </p>
              )}
            </div>
            <div className="space-y-2 flex flex-col mt-8">
              <h1 className="font-medium mb-4 text-xl text-[#101010] dark:text-white">
                Responsibilities{" "}
              </h1>
              {/* Access Level Checkboxes */}
              <Controller
                name="responsibilities"
                control={form.control}
                render={({ field }) => (
                  <div className="flex flex-col space-y-1 items-stretch justify-center">
                    <Checkbox
                      isSelected={field.value.includes("project_planning")}
                      onChange={() => {
                        if (field.value.includes("project_planning")) {
                          field.onChange(
                            field.value.filter(
                              (v: string) => v !== "project_planning"
                            )
                          );
                        } else {
                          field.onChange([...field.value, "project_planning"]);
                        }
                      }}
                    >
                      Project Planning
                    </Checkbox>
                    <Checkbox
                      isSelected={field.value.includes("team_management")}
                      onChange={() => {
                        if (field.value.includes("team_management")) {
                          field.onChange(
                            field.value.filter(
                              (v: string) => v !== "team_management"
                            )
                          );
                        } else {
                          field.onChange([...field.value, "team_management"]);
                        }
                      }}
                    >
                      Team Management
                    </Checkbox>
                    <Checkbox
                      isSelected={field.value.includes("resource_allocation")}
                      onChange={() => {
                        if (field.value.includes("resource_allocation")) {
                          field.onChange(
                            field.value.filter(
                              (v: string) => v !== "resource_allocation"
                            )
                          );
                        } else {
                          field.onChange([
                            ...field.value,
                            "resource_allocation",
                          ]);
                        }
                      }}
                    >
                      Resource Allocation
                    </Checkbox>
                    <Checkbox
                      isSelected={field.value.includes("reporting")}
                      onChange={() => {
                        if (field.value.includes("reporting")) {
                          field.onChange(
                            field.value.filter((v: string) => v !== "reporting")
                          );
                        } else {
                          field.onChange([...field.value, "reporting"]);
                        }
                      }}
                    >
                      Reporting
                    </Checkbox>
                  </div>
                )}
              />
              {form.formState.errors.responsibilities && (
                <p className="text-red-500 text-sm">
                  {form.formState.errors.responsibilities.message}
                </p>
              )}
            </div>
          </div>
        </CardContainer>
        <div className="flex justify-end gap-4 mt-8">
          <Button isLoading={isPending} type="submit" color="primary">
            Save
          </Button>
        </div>
      </form>
    </div>
  );
}

export default AddMemberForm;
