import React, { useState, useEffect } from "react";
import { Pencil, Trash2, X } from "lucide-react";
import NewMembersDropdown from "@rofodio/ui/new-members-dropdown";
import MultiSelectionDropdown from "../MultiSelectionDropdown";
import { useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { User } from "@rofodio/types/auth";
import { RootState } from "@/store/Store";
import { Entity } from "@rofodio/types/messages";
import { getAllJobTitles, getFilteredUsers } from "@rofodio/store/auth-slice";
import showToast from "@rofodio/utils/show-toast";



interface EditEntityModalProps {
  isOpen: boolean;
  onClose: () => void;
  entity: Entity;
  allUsers: User[];
  entityType: "channel" | "group";
  projectId?: string;
  onSubmit: (data: {
    entityId: string;
    name: string;
    membersToAdd: string[];
    membersToRemove: string[];
  }) => Promise<void>;
  onDelete: (entityId: string) => Promise<void>;
}

function EditEntityModal({
  isOpen,
  onClose,
  entity,
  allUsers,
  entityType,
  projectId,
  onSubmit,
  onDelete,
}: EditEntityModalProps) {
  const [name, setName] = useState(entity.name);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const { user } = useSelector((state: RootState) => state.auth);

  // For form-based member management (used with NewMembersDropdown)
  const { watch, setValue } = useForm({
    defaultValues: {
      team: entity.members.map((member) => member.id),
    },
  });

  // For state-based member management (used with MultiSelectionDropdown)
  const [selectedMembers, setSelectedMembers] = useState<string[]>(
    entity.members.map((member) => member.id)
  );

  useEffect(() => {
    setName(entity.name);
    setValue(
      "team",
      entity.members.map((member) => member.id)
    );
    setSelectedMembers(entity.members.map((member) => member.id));
  }, [entity, setValue]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    
    if (isSubmitting) return;
    
    setIsSubmitting(true);
    
    try {
      // Determine which members to add/remove based on the dropdown component being used
      let currentMembers: string[];
      if (entityType === "channel") {
        currentMembers = watch("team");
      } else {
        currentMembers = selectedMembers;
      }

      const membersToAdd: string[] = currentMembers.filter(
        (m) => !entity.members.some((em) => em.id === m)
      );

      const membersToRemove: string[] = entity.members
        .filter((m) => !currentMembers.includes(m.id))
        .map((m) => m.id);

      await onSubmit({
        entityId: entity._id,
        name,
        membersToAdd,
        membersToRemove
      });

      showToast(`${entityLabel} "${name}" updated successfully`, "success");
      onClose();
    } catch (error) {
      console.error('Error updating entity:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    if (isDeleting) return;
    
    setIsDeleting(true);
    
    try {
      await onDelete(entity._id);
      showToast(`${entityLabel} "${entity.name}" deleted successfully`, "success");
      setShowDeleteConfirm(false);
      onClose();
    } catch (error) {
      console.error('Error deleting entity:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  if (!isOpen) return null;

  // Determine if the user can edit the group (always true for channels, conditional for groups)
  const canEdit = entityType === "channel" ||
    user?.isWorkspaceAdmin ||
    (entity.createdBy && entity.createdBy._id === user?.id);

  const entityLabel = entityType === "channel" ? "Channel" : "Group";

  return (
    <>
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-x-hidden overflow-y-auto outline-none focus:outline-none bg-black bg-opacity-30">
          <div className="relative w-auto max-w-sm mx-auto my-6 bg-white rounded-lg shadow-lg dark:bg-gray-800 p-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">
              Delete {entityLabel}
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Are you sure you want to delete the {entityType} "{entity.name}"? This
              action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-500 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={confirmDelete}
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
      <div
        id={`edit-${entityType}-modal`}
        className="fixed inset-0 z-50 flex items-center justify-center overflow-x-hidden overflow-y-auto outline-none focus:outline-none bg-black bg-opacity-30"
      >
        <div className="relative w-auto max-w-lg mx-auto my-6">
          <div className="relative flex flex-col w-full bg-white border-0 rounded-lg shadow-lg outline-none focus:outline-none dark:bg-gray-800">
            <div className="flex items-start justify-between p-5 border-b border-solid rounded-t border-gray-300 dark:border-gray-700">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                Edit {entityLabel}
              </h3>
              <button
                className="p-1 ml-auto bg-transparent border-0 text-black float-right text-3xl leading-none font-semibold outline-none focus:outline-none"
                onClick={onClose}
              >
                <X size={20} className="text-gray-500 dark:text-gray-400" />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="p-6 flex-auto">
                <div className="space-y-4">
                  <div>
                    <label
                      className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300"
                      htmlFor={`${entityType}-name`}
                    >
                      {entityLabel} Name
                    </label>
                    <input
                      id={`${entityType}-name`}
                      className="form-input w-full px-3 py-2 text-gray-900 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      disabled={!canEdit}
                    />
                  </div>

                  {/* Render appropriate dropdown based on entity type */}
                  {entityType === "channel" ? (
                    <>
                      <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                        Members
                      </label>
                      <NewMembersDropdown
                        getAllJobTitles={getAllJobTitles}
                        showFilter={false}
                        options={allUsers}
                        selectedMembers={watch("team")}
                        onSelect={(option) => {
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
                        getFilteredUsers={getFilteredUsers}
                      />
                    </>
                  ) : (
                    <MultiSelectionDropdown
                      options={allUsers}
                      label="Members"
                      value={selectedMembers}
                      onChange={setSelectedMembers}
                      isRequired={true}
                      isDisabled={!canEdit}
                    />
                  )}
                </div>
              </div>
              <div className="flex items-center justify-end p-6 border-t border-solid border-gray-300 dark:border-gray-700 rounded-b">
                {canEdit && (
                  <button
                    type="button"
                    className="px-4 py-2 mr-2 text-sm font-medium text-red-700 bg-red-100 border border-transparent rounded-md hover:bg-red-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-red-500 dark:bg-red-900 dark:text-red-100 dark:hover:bg-red-800 disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={handleDelete}
                    disabled={isSubmitting || isDeleting}
                  >
                    <Trash2 className="w-4 h-4 inline-block mr-1" />
                    Delete {entityLabel}
                  </button>
                )}
                <button
                  type="button"
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-500 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={onClose}
                  disabled={isSubmitting || isDeleting}
                >
                  Cancel
                </button>
                {canEdit && (
                  <button
                    type="submit"
                    className="ml-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={isSubmitting || isDeleting}
                  >
                    <Pencil className="w-4 h-4 inline-block mr-1" />
                    {isSubmitting ? 'Saving...' : 'Save Changes'}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}

export default EditEntityModal;
