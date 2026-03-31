import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Calendar, Users } from "lucide-react";
import { useForm, SubmitHandler } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import PageHeader from "../../components/ui/PageHeader";
import { createContactsGroup, fetchContacts } from "@rofodio/store/contacts-slice";
import MembersDropdown from "@rofodio/ui/members-dropdown";
import { Contact, ContactSearchParams } from "../../lib/contacts";
import { AppDispatch, RootState } from "@/store/store";
import showToast from "@rofodio/utils/show-toast";

// Define form values interface
interface FormValues {
  groupName: string;
  description?: string;
}

// Define member option interface
interface MemberOption {
  id: string;
  name: string;
  avatar?: string;
}

// Define group data interface
interface GroupData {
  name: string;
  description?: string;
  contacts: string[];
}

const schema = yup.object().shape({
  groupName: yup.string().required("Group name is required"),
  description: yup.string(),
});

function AddGroup() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    // Provide required parameters for fetchContacts
    dispatch(fetchContacts({
      page: 1,
      limit: 100
    } as ContactSearchParams));
  }, [dispatch]);

  const { contacts, createGroupStatus } = useSelector(
    (state: RootState) => state.contacts
  );


  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    const groupData: GroupData = {
      name: data.groupName,
      description: data.description,
      contacts: selectedMembers,
    };

    try {
      await dispatch(createContactsGroup(groupData as any)).unwrap();
      navigate("/communication/contacts?tab=group");
    } catch (err) {
      showToast("Failed to create group", "error");
    }
  };

  // Create member options from contacts
  const memberOptions = contacts?.contacts?.map((contact: Contact) => ({
    id: contact.id,
    name: `${contact.firstName} ${contact.lastName}`,
    avatar: contact.avatar,
  })) || [];

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">
      {/* Header */}
      <PageHeader>
        <div className="flex items-center gap-3 py-2.5">
          <Users className="text-gray-600 dark:text-gray-300 dark:text-gray-200" size={24} />
          <div>
            <h2 className="text-lg font-medium dark:text-white">New Group</h2>
          </div>
        </div>
      </PageHeader>

      {/* Form */}
      <div>
        {/* Group Information */}
        <div className="rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 p-6 mb-6">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <Calendar
                size={20}
                className="text-gray-600 dark:text-gray-300"
              />
              <h2 className="text-base font-semibold dark:text-white">
                Group Information
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">
                  Group Name
                </label>
                <input
                  type="text"
                  {...register("groupName")}
                  className={`w-full border ${errors.groupName
                    ? "border-red-500"
                    : "border-gray-300 dark:border-gray-600"
                    } rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-primary-600 focus:border-primary-600`}
                  placeholder="Enter group name"
                />
                {errors.groupName && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.groupName.message}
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
            </div>
          </div>
        </div>

        {/* Members */}
        <div className="rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 p-6 mb-6">
          <div className="flex items-center gap-3 mb-6">
            <Users size={20} className="text-gray-600 dark:text-gray-300" />
            <h2 className="text-base font-semibold dark:text-white">Members</h2>
          </div>

          <div className="space-y-4">
            <MembersDropdown
              options={memberOptions}
              selectedMembers={selectedMembers}
              onSelect={(option: any) => {
                setSelectedMembers((prev: string[]) => {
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
          </div>
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-3">
          <button
            onClick={() => navigate("/communication/contacts?tab=group")}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:text-white"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit(onSubmit)}
            disabled={createGroupStatus === "loading"}
            className={`px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 flex items-center gap-2 ${createGroupStatus === "loading"
              ? "opacity-50 cursor-not-allowed"
              : ""
              }`}
          >
            {createGroupStatus === "loading" ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Adding...</span>
              </>
            ) : (
              "Add Group"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AddGroup;
