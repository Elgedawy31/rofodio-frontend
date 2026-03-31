import React from "react";
import { useForm, Controller, SubmitHandler } from "react-hook-form";
import { useSelector } from "react-redux";
import { X } from "lucide-react";
import NewMembersDropdown from "../../NewMembersDropdown";
import { RootState } from "@/store/Store";

interface AddDepartmentModalProps {
  modalOpen: boolean;
  setModalOpen: (open: boolean) => void;
  onSubmit: (data: DepartmentFormData) => void;
  status?: string;
}

interface DepartmentFormData {
  workspaceId: string;
  name: string;
  team?: string[];
  membersIds: string[];
 
}

interface FormValues {
  name: string;
  team: string[];
}

function AddDepartmentModal({
  modalOpen,
  setModalOpen,
  onSubmit,
  status = "idle",
}: AddDepartmentModalProps) {
  const users = useSelector((state: RootState) => state.auth.users);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    reset,
  } = useForm<FormValues>({
    defaultValues: {
      name: "",
      team: [],
    },
  });

  const { currentWorkspace } = useSelector(
    (state: RootState) => state.workspace
  );

  const handleFormSubmit: SubmitHandler<FormValues> = (data) => {
    onSubmit({ workspaceId: currentWorkspace?.id, ...data, membersIds: data.team });
    reset();
  };

  if (!modalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-x-hidden overflow-y-auto outline-none focus:outline-none bg-black bg-opacity-30">
      <div
        className="relative w-auto mx-auto my-6"
        style={{ minWidth: "500px" }}
      >
        <div className="relative flex flex-col w-full bg-white border-0 rounded-lg shadow-lg outline-none focus:outline-none dark:bg-gray-800">
          {/* Modal header */}
          <div className="flex items-start justify-between p-5 border-b border-solid rounded-t border-gray-300 dark:border-gray-700">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
              Add New Department
            </h3>
            <button
              className="p-1 ml-auto bg-transparent border-0 text-black float-right text-3xl leading-none font-semibold outline-none focus:outline-none"
              onClick={() => setModalOpen(false)}
            >
              <X size={20} className="text-gray-500 dark:text-gray-400" />
            </button>
          </div>

          <form onSubmit={handleSubmit(handleFormSubmit)}>
            <div className="p-6 flex-auto">
              <div className="space-y-4">
                {/* Department Name */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-800 dark:text-gray-100" htmlFor="department-name-new">
                    Department Name
                    <span className="text-red-500">*</span>
                  </label>
                  <Controller
                    name="name"
                    control={control}
                    rules={{ required: "Department name is required" }}
                    render={({ field }) => (
                      <input
                        {...field}
                        id="department-name-new"
                        type="text"
                        placeholder="Enter department name"
                        className={`w-full px-4 py-2.5 border ${errors.name ? "border-red-500" : "border-gray-300 dark:border-gray-600"} rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-gray-100 transition-colors duration-200`}
                      />
                    )}
                  />
                  {errors.name && (
                    <div className="text-xs mt-1 text-red-500">
                      {errors.name.message}
                    </div>
                  )}
                </div>

                {/* Members Selection */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-800 dark:text-gray-100">
                    Members
                  </label>
                  <NewMembersDropdown
                    showFilter={false}
                    options={currentWorkspace?.members}
                    selectedMembers={watch("team")}
                    onSelect={(option: { id: string }) => {
                      const currentTeam = watch("team");
                      if (currentTeam.includes(option.id)) {
                        setValue(
                          "team",
                          currentTeam.filter((id) => id !== option.id)
                        );
                      } else {
                        setValue("team", [...currentTeam, option.id]);
                      }
                    }}
                    onRemove={(index: number) => {
                      const currentTeam = watch("team");
                      setValue(
                        "team",
                        currentTeam.filter((_, i) => i !== index)
                      );
                    }}
                  />
                  {errors.team && (
                    <div className="text-xs mt-1 text-red-500">
                      {errors.team.message}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end p-6 border-t border-solid border-gray-300 dark:border-gray-700 rounded-b">
              <button
                type="button"
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-700"
                onClick={() => {
                  setModalOpen(false);
                  reset();
                }}
              >
                Cancel
              </button>
              <button
                disabled={status === "adding"}
                type="submit"
                className="ml-2 px-4 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md hover:bg-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-green-500 dark:bg-green-500 dark:hover:bg-green-600"
              >
                {status === "adding" ? "Adding..." : "Add Department"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AddDepartmentModal;
