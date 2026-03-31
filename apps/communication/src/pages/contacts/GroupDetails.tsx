import React, { useEffect, useState } from "react";
import MembersDropdown from "@rofodio/ui/members-dropdown";
import { useForm, SubmitHandler } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  Users,
  Trash2,
  UserPlus,
  Calendar,
} from "lucide-react";
import PageHeader from "../../components/ui/PageHeader";
import DeleteModal from "../../partials/contacts/DeleteModal";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  deleteContactsGroup,
  fetchContactsGroupById,
  updateContactsGroup,
  fetchContacts,
  fetchGroupMsgs,
  addContactsToGroup,
  removeContactsFromGroup,
} from "@rofodio/store/contacts-slice";
import RenderMessages from "../../partials/components/RenderMessages";
import InboxFooter from "../../partials/contacts/InboxFooter";
import moment from "moment";
import { Contact, ContactSearchParams } from "../../lib/contacts";
import { AppDispatch, RootState } from "@/store/store";

// Define form values interface
interface FormValues {
  name: string;
  description?: string;
}



// Define member option interface
interface MemberOption {
  id: string;
  name: string;
  avatar?: string;
}

const GroupDetails: React.FC = () => {
  const { id } = useParams();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
  const {
    selectedGroup,
    contacts,
    selectedGroupStatus,
    updateGroupStatus,
    deleteGroupStatus,
    addContactsToGroupStatus,
  } = useSelector((state: RootState) => state.contacts);
  const [showAddMembers, setShowAddMembers] = useState<boolean>(false);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

  useEffect(() => {
    dispatch(fetchContacts({
      page: 1,
      limit: 100
    } as ContactSearchParams));
  }, [dispatch]);

  useEffect(() => {
    if (id) {
      dispatch(fetchContactsGroupById(id));
    }
  }, [dispatch, id]);

  const schema = yup.object().shape({
    name: yup.string().required("Group name is required"),
    description: yup.string(),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: {
      name: selectedGroup?.name || "",
      description: selectedGroup?.description || "",
    },
  });

  useEffect(() => {
    if (selectedGroup) {
      setValue("name", selectedGroup.name);
      setValue("description", selectedGroup?.description ? selectedGroup.description : "");
    }
  }, [selectedGroup, setValue]);

  const onSubmit: SubmitHandler<FormValues> = (data) => {
    if (!id) return;

    dispatch(updateContactsGroup({ id, groupData: data } as any)).then(() => {
      navigate("/communication/contacts?tab=group");
    });
  };

  const handleRemoveMember = (memberId: string) => {
    if (!id) return;

    dispatch(
      removeContactsFromGroup({
        groupId: id,
        contacts: [memberId],
      } as any)
    ).then(() => {
      dispatch(fetchContactsGroupById(id));
    });
  };

  const handleDeleteGroup = () => {
    if (!id) return;

    dispatch(deleteContactsGroup(id)).then(() => {
      navigate("/communication/contacts?tab=group");
      setIsDeleteModalOpen(false);
    });
  };

  useEffect(() => {
    if (id) {
      dispatch(fetchGroupMsgs(id as any));
    }
  }, [id, dispatch]);

  const messages = useSelector((state: RootState) => state.contacts.messages);

  return (
    <div className="p-6 bg-mainBg dark:bg-gray-900 min-h-screen">
      {selectedGroupStatus === "loading" ? (
        <div className="flex items-center justify-center h-[calc(100vh-100px)]">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary-600"></div>
        </div>
      ) : (
        <>
          {/* Header using PageHeader component */}
          <PageHeader>
            <div className="flex items-center gap-2">
              <Users className="text-gray-600 dark:text-gray-300" size={24} />
              <h2 className="text-lg font-medium dark:text-white">
                Group Details
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-500 dark:text-gray-300">
                Add on{" "}
                {selectedGroup?.createdAt ? moment(selectedGroup.createdAt).format("MMM DD, h:mm A") : ""}
              </span>
              <button
                className="px-6 py-3 bg-red-700 text-white rounded-full hover:bg-red-600 flex gap-2 items-center"
                onClick={() => setIsDeleteModalOpen(true)}
              >
                <Trash2 /> Delete
              </button>
            </div>
          </PageHeader>

          {/* Main Content */}
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow">
            {/* Group Information Section */}
            <div className="mb-7">
              <div className="flex items-center gap-3 mb-6">
                <h3 className="font-semibold text-xl flex gap-3">
                  <Calendar /> Group Information
                </h3>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1 dark:text-gray-300">
                    Group Name
                  </label>
                  <input
                    type="text"
                    {...register("name")}
                    className={`w-full border ${errors.name
                      ? "border-red-500"
                      : "border-gray-300 dark:border-gray-600"
                      } rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-primary-600 focus:border-primary-600`}
                    placeholder="Enter group name"
                  />
                  {errors.name && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.name.message}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 dark:text-gray-300">
                    Description
                  </label>
                  <textarea
                    {...register("description")}
                    className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-primary-600 focus:border-primary-600"
                    placeholder="Enter group description"
                    rows={3}
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-4 mt-4">
                  <button
                    className="px-6 py-2 text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-full hover:bg-gray-50 dark:hover:bg-gray-800"
                    onClick={() =>
                      navigate("/communication/contacts?tab=group")
                    }
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    onClick={handleSubmit(onSubmit)}
                    disabled={updateGroupStatus === "loading"}
                    className={`px-6 py-2 bg-primary-600 text-white rounded-full hover:bg-primary-700 flex items-center gap-2 ${updateGroupStatus === "loading"
                      ? "opacity-50 cursor-not-allowed"
                      : ""
                      }`}
                  >
                    {updateGroupStatus === "loading" ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Saving...</span>
                      </>
                    ) : (
                      "Save Changes"
                    )}
                  </button>
                </div>
              </div>
            </div>
            {/* Team Members Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-xl flex gap-3">
                  <Users /> Team members ({selectedGroup?.contacts?.length || 0}
                  )
                </h3>
                <button
                  onClick={() => setShowAddMembers(!showAddMembers)}
                  className="text-primary-600 hover:text-primary-700 flex items-center gap-2"
                >
                  <UserPlus size={18} /> Add Members
                </button>
              </div>
              {showAddMembers && (
                <div className="space-y-4">
                  <MembersDropdown
                    options={
                      contacts?.contacts
                        ?.filter(
                          (contact: Contact) =>
                            !selectedGroup?.contacts?.some(
                              (member: Contact) => member.id === contact.id
                            )
                        )
                        .map((contact: Contact) => ({
                          id: contact.id,
                          name: `${contact.firstName} ${contact.lastName}`,
                          avatar: contact.avatar,
                        })) || []
                    }
                    selectedMembers={selectedMembers}
                    onSelect={(option: MemberOption) => {
                      setSelectedMembers((prev) => {
                        if (prev.includes(option.id)) {
                          return prev.filter((id) => id !== option.id);
                        }
                        return [...prev, option.id];
                      });
                    }}
                    onRemove={(index: number) =>
                      setSelectedMembers((members) =>
                        members.filter((_, i) => i !== index)
                      )
                    }
                  />
                  <div className="flex justify-end space-x-4">
                    <button
                      type="button"
                      className="px-4 py-2 text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
                      onClick={() => {
                        setSelectedMembers([]);
                        setShowAddMembers(false);
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="inline-flex items-center px-4 py-2 text-white bg-primary-600 border border-transparent rounded-lg shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                      onClick={() => {
                        if (!id) return;

                        dispatch(
                          addContactsToGroup({
                            groupId: id,
                            contacts: selectedMembers,
                          } as any)
                        ).then(() => {
                          setSelectedMembers([]);
                          setShowAddMembers(false);
                          dispatch(fetchContactsGroupById(id));
                        });
                      }}
                      disabled={addContactsToGroupStatus === "loading"}
                    >
                      {addContactsToGroupStatus === "loading" ? (
                        <>
                          <svg
                            className="w-5 h-5 mr-3 -ml-1 text-white animate-spin"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            ></circle>
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            ></path>
                          </svg>
                          Adding...
                        </>
                      ) : (
                        "Add"
                      )}
                    </button>
                  </div>
                </div>
              )}

              <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-500">
                {!selectedGroup?.contacts || selectedGroup.contacts.length === 0 ? (
                  <div className="text-center py-4">No Available Members</div>
                ) : (
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200 dark:border-gray-700">
                        <th className="px-4 py-3 text-left">
                          <input
                            type="checkbox"
                            className="rounded border-gray-300"
                          />
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500 dark:text-gray-300">
                          ID
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500 dark:text-gray-300">
                          Name
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500 dark:text-gray-300">
                          Phone
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500 dark:text-gray-300">
                          Email
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500 dark:text-gray-300">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedGroup?.contacts?.map((member: Contact, index: number) => (
                        <tr
                          key={member.id}
                          className="border-b border-gray-200 dark:border-gray-700"
                        >
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              className="rounded border-gray-300"
                            />
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">
                            {String(index + 1).padStart(3, "0")}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={member?.avatar || "/avatar.png"}
                                onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
                                  const target = e.target as HTMLImageElement;
                                  target.src = "/avatar.png";
                                }}
                                alt={member?.name || ""}
                                className="w-8 h-8 rounded-full object-cover"
                              />

                              <span className="text-sm font-medium">
                                {member.firstName} {member.lastName}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">
                            {member.phoneNumber}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">
                            {member.email}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <button
                                className="p-1 hover:bg-gray-100 rounded"
                                onClick={() => handleRemoveMember(member.id)}
                              >
                                <Trash2 size={16} className="text-gray-500 dark:text-gray-300" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            {/* Activity Section */}
            <div className="space-y-4 mt-6">
              <label className="flex items-center gap-2 font-semibold">
                <span>Activity</span>
              </label>

              <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-500">
                {/* Messages Container */}
                <div className="h-[400px] p-6 space-y-6 overflow-y-auto custom-scrollbar">
                  {id && messages?.map((msg: any, index: number) => (
                    <RenderMessages key={msg._id || index} msg={msg} />
                  ))}
                </div>

                {/* Message Input */}
                <InboxFooter
                  testId={selectedGroup?.contacts?.map((contact: Contact) => contact.id).join(',')}
                  groupId={id || ""}
                  type="group"
                  selectedChat={null}
                />
              </div>
            </div>
          </div>
          {isDeleteModalOpen && (
            <DeleteModal
              isOpen={isDeleteModalOpen}
              onClose={() => setIsDeleteModalOpen(false)}
              onConfirm={handleDeleteGroup}
              title={`Delete Group`}
              message={`Are you sure you want to delete this group?`}
              status={deleteGroupStatus}
            />
          )}
        </>
      )}
    </div>
  );
};

export default GroupDetails;
