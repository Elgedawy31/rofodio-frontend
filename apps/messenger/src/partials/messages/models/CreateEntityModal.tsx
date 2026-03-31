import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import MultiSelectionDropdown from "../MultiSelectionDropdown";
import { CreateEntity } from "@rofodio/types/messages";
import { AppDispatch, RootState } from "@/store/Store";
import { fetchProjects } from "@rofodio/store/projects-slice";
// import showToast from "@rofodio/utils/show-toast";

interface NewChatProps {
  formData: any;
  setFormData: React.Dispatch<React.SetStateAction<CreateEntity>>;
  isOpen: boolean;
  onClose: () => void;
  type: string | null;
  onSubmit: (formData: CreateEntity) => void;
}

function CreateEntityModal({
  formData,
  setFormData,
  isOpen,
  onClose,
  type,
  onSubmit,
}: NewChatProps) {
  const { users, user: creator } = useSelector(
    (state: RootState) => state.auth
  );
  const { projects } = useSelector((state: RootState) => state.projects);
  const dispatch = useDispatch<AppDispatch>();

  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      dispatch(fetchProjects());
    }
  }, [isOpen]);

  const handleInputChange = (e: any) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleMembersChange = (selectedMembers: string[]) => {
    if (selectedMembers?.length > 0) {
      setFormData((prevState) => ({
        ...prevState,
        members: selectedMembers,
      }));
    } else {
      setFormData({
        name: "",
        members: [],
        projectId: "",
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isSubmitting) return;
    
    setIsSubmitting(true);
    setErrorMsg("");
    
    try {
      if (type === "channel") {
        const channelData = {
          name: formData.name,
          projectId: formData.projectId,
          members: formData.members,
        };
        if (!formData.projectId || !formData.name) {
          setErrorMsg("Please enter a name and select a project to continue.");
          setTimeout(() => {
            setErrorMsg("");
          }, 3000);
          setIsSubmitting(false);
          return;
        }
        await onSubmit(channelData);
        // showToast(`Channel "${formData.name}" created successfully`, "success"); general noti already handle this
      } else {
        if (!formData.name) {
          setErrorMsg("Please enter a name to continue.");
          setTimeout(() => {
            setErrorMsg("");
          }, 3000);
          setIsSubmitting(false);
          return;
        }
        await onSubmit(formData);
        // showToast(`Group "${formData.name}" created successfully`, "success"); general noti already handle this
      }
      onClose();
    } catch (error) {
      console.error('Error creating entity:', error);
      setErrorMsg('An error occurred while creating the ' + type + '. Please try again.');
      setTimeout(() => {
        setErrorMsg("");
      }, 5000);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const filteredUsers =
    users?.length > 0 ? users?.filter((user) => user.id !== creator?.id) : [];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div
          className="fixed inset-0 bg-black bg-opacity-30 transition-opacity"
          onClick={onClose}
        ></div>
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen"></span>
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full dark:bg-gray-800">
          <div className="px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="sm:flex sm:items-start">
              <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-gray-100">
                  Create new {type}
                </h3>
                <div className="mt-2">
                  <form onSubmit={handleSubmit}>
                    <div className="space-y-3">
                      <div>
                        <label
                          className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300"
                          htmlFor="name"
                        >
                          {type === "group" ? "Group" : "Channel"} name{" "}
                          <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="name"
                          name="name"
                          className="form-input w-full px-2 py-1 dark:bg-gray-700 dark:text-gray-100"
                          type="text"
                          required
                          value={formData.name}
                          onChange={handleInputChange}
                        />
                      </div>

                      {type === "channel" && (
                        <div>
                          <label
                            className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300"
                            htmlFor="project"
                          >
                            Project <span className="text-red-500">*</span>
                          </label>
                          <select
                            id="projectId"
                            name="projectId"
                            className="form-select w-full px-2 py-1 dark:bg-gray-700 dark:text-gray-100"
                            required
                            value={formData.projectId}
                            onChange={handleInputChange}
                          >
                            <option className='dark:bg-gray-800' value="">Select a project</option>
                            {projects?.map((project: any) => {
                              return (
                                <option className='dark:bg-gray-800' key={project._id} value={project._id}>
                                  {project.name}
                                </option>
                              );
                            })}
                          </select>
                        </div>
                      )}

                      {type === "group" && (
                        <MultiSelectionDropdown
                          options={filteredUsers}
                          label="Members"
                          value={formData.members}
                          onChange={handleMembersChange}
                          isRequired={true}
                          isDisabled={false}
                        />
                      )}
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
          {errorMsg ? (
            <p className="text-xs pl-8 text-red-600 pb-4">{errorMsg}</p>
          ) : null}
          <div className="bg-gray-50 dark:bg-gray-700 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Creating...' : `Create ${type === "group" ? "Group" : "Channel"}`}
            </button>
            <button
              type="button"
              className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm dark:bg-gray-600 dark:text-gray-100 dark:border-gray-500 dark:hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreateEntityModal;
