import React, { useEffect, useState, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import UserAvatar from "@rofodio/ui/user-avatar";
import { editUser, initializeUser } from "@rofodio/store/auth-slice";
import { useGoogleLogin } from "@react-oauth/google";
import {
  uploadFiles,
  colors,
  updatePrimaryColor,
  getUserColorPreference,
  getAuthHeaders,
  updateUserProfile,
} from "@rofodio/utils/utils";
import axios from "axios";
import {
  Notebook,
  Calendar,
  Mail,
  User as UserIcon,
  Trash2,
  Bandage,
} from "lucide-react";
import ImageEditor from "@rofodio/ui/image-editor";
import WeeklySchedule from "../partials/profile/WeeklySchedule";
import EmailLoginModal from "../partials/profile/EmailLoginModal";
import DeleteNotifications from "../partials/profile/DeleteNotifications";
import SelfPhoneNumberForm from "../partials/profile/SelfPhoneNumberForm";
import { AppDispatch, RootState } from "@/store/Store";
import showToast from "@rofodio/utils/show-toast";
import { Role } from "@rofodio/types/auth";
import ThemeColor from "@/partials/profile/ThemeColor";
import {
  SelfProfileFormData,
  transformUserToSelfFormData,
  transformSelfFormDataToUser,
  createSelfProfileResolver,
} from "../utils/formUtils";

interface GoogleAccount {
  token: string;
  refreshToken?: string;
  email: string;
  name: string;
}

function Profile() {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [tempAvatarView, setTempAvatarView] = useState<string>("");
  const [accounts, setAccounts] = useState<GoogleAccount[]>([]);
  const [selectedColor, setSelectedColor] = useState<string>("primary");
  const [showEmailLoginModal, setShowEmailLoginModal] = useState<boolean>(false);
  const dispatch = useDispatch<AppDispatch>();

  const SCOPES =
    "https://www.googleapis.com/auth/calendar.readonly https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/drive.file ";

  const { user, status } = useSelector((state: RootState) => state.auth);

  // Form management with React Hook Form
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<SelfProfileFormData>({
    resolver: createSelfProfileResolver(),
    defaultValues: transformUserToSelfFormData(user),
  });

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [showImageEditor, setShowImageEditor] = useState<boolean>(false);
  const [tempImage, setTempImage] = useState<string | null>(null);
  const [roles, setRoles] = useState<Role[]>([]);

  const fetchRoles = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/auth/roles?perms=0`, getAuthHeaders());
      if (response.data) {
        setRoles(response.data);
      }
    } catch (error) {
      console.error('Error fetching roles:', error);
      showToast('Failed to fetch roles', 'error');
    }
  };

  useEffect(() => {
    // Initialize color from user preferences
    const colorPreference = getUserColorPreference();
    setSelectedColor(colorPreference);
    updatePrimaryColor(colorPreference);
    fetchRoles();
  }, []);

  useEffect(() => {
    if (user?.config?.primary) {
      const colorName =
        Object.keys(colors).find(
          (key) => colors[key].hex === user.config.primary
        ) || "primary";
      setSelectedColor(colorName);
      updatePrimaryColor(colorName);
    }
  }, [user]);

  // Reset form when user changes
  useEffect(() => {
    if (user) {
      reset(transformUserToSelfFormData(user));
    }
  }, [user, reset]);

  const handleColorChange = async (color: string): Promise<void> => {
    setSelectedColor(color);
    // Update CSS variables immediately
    updatePrimaryColor(color);

    try {
      if (!user) return;

      const updatedUser = {
        id: user.id,
        config: {
          ...user.config,
          primary: colors[color].hex,
        },
      };
      const result = await dispatch(editUser(updatedUser));
      if (editUser.fulfilled.match(result)) {
        showToast("Theme color updated successfully", "success");
      }
    } catch (error) {
      showToast("Failed to update theme color", "error");
    }
  };

  const uploadFile = async (): Promise<string[] | null> => {
    if (selectedFiles.length > 0) {
      try {
        const uploadResults = await Promise.all(
          Array.from(selectedFiles).map((file) => uploadFiles([file]))
        );
        const uploadedFileNames = uploadResults.map(
          (innerArray) => innerArray[0].name
        );

        return uploadedFileNames;
      } catch (error) {
        showToast("Failed to upload image. Please try again.", "error");
        return null;
      }
    }
    return [];
  };

  const handleEdit = (): void => {
    setTempAvatarView("");
    setIsEditing(true);
    reset(transformUserToSelfFormData(user));
  };

  const handleCancel = (): void => {
    setIsEditing(false);
    setTempAvatarView("");
    setSelectedFiles([]);
    reset(transformUserToSelfFormData(user));
  };

  const onSubmit = async (formData: SelfProfileFormData): Promise<void> => {
    if (isLoading) return;

    setIsLoading(true);
    try {
      if (!user) return;

      // Get only the changed fields
      const changes = transformSelfFormDataToUser(formData, user);

      // Handle avatar upload separately
      let avatarFileName: string[] | null = null;
      if (selectedFiles?.length) {
        avatarFileName = await uploadFile();
        if (avatarFileName?.length) {
          changes.avatar = avatarFileName[0];
        }
      }

      // Log the changes for debugging
      console.log('Changes to be sent to API:', changes);

      // Only proceed if there are actual changes
      if (Object.keys(changes).length === 0) {
        showToast("No changes to save", "info");
        setIsEditing(false);
        return;
      }

      // Always include ID for the API
      const fieldsToUpdate = {
        id: user.id,
        ...changes,
      };

      await updateUserProfile(fieldsToUpdate, user.id || "");

      // Update localStorage with properly merged data
      const updatedUser = { ...user };

      // Merge changes properly, especially for nested objects like phone
      Object.keys(changes).forEach(key => {
        if (key === 'phone' && changes.phone && user.phone) {
          // Merge phone object properly to preserve unchanged fields
          updatedUser.phone = {
            ...user.phone,
            ...changes.phone
          };
        } else if (key === 'avatar' && avatarFileName?.length) {
          // Handle avatar URL formatting
          updatedUser.avatar = avatarFileName[0]?.startsWith(
            "https://teamapp2024.s3.amazonaws.com/"
          )
            ? avatarFileName[0]
            : "https://teamapp2024.s3.amazonaws.com/" + avatarFileName[0];
        } else {
          (updatedUser as any)[key] = changes[key];
        }
      });

      localStorage.setItem("user", JSON.stringify(updatedUser));
      dispatch(initializeUser());

      setIsEditing(false);
      setSelectedFiles([]);
      setTempAvatarView("");
      showToast("Profile updated successfully", "success");
    } catch (error) {
      showToast("Failed to update profile. Please try again.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const login = useGoogleLogin({
    onSuccess: async (response) => {
      try {
        // Fetch user profile
        const userInfoResponse = await axios.get(
          "https://www.googleapis.com/oauth2/v3/userinfo",
          {
            headers: {
              Authorization: `Bearer ${response.access_token}`,
            },
          }
        );

        const accounts: GoogleAccount[] = JSON.parse(
          localStorage.getItem("googleAccounts") || "[]"
        );

        const newAccount: GoogleAccount = {
          token: response.access_token,
          refreshToken: (response as Record<string, any>).refresh_token,
          email: userInfoResponse.data.email,
          name: userInfoResponse.data.name,
        };

        const existingIndex = accounts.findIndex(
          (acc) => acc.email === userInfoResponse.data.email
        );
        if (existingIndex >= 0) {
          accounts[existingIndex] = newAccount;
        } else {
          accounts.push(newAccount);
        }

        // Save back to localStorage
        localStorage.setItem("googleAccounts", JSON.stringify(accounts));
        localStorage.setItem("googleEmail", userInfoResponse.data.email);
        localStorage.setItem("googleName", userInfoResponse.data.name);

        setAccounts([...accounts]);
        window.dispatchEvent(new Event("googleAccountsUpdated"));
      } catch (error) {
        showToast("Failed to login with Google. Please try again.", "error");
      }
    },
    onError: (error) => {
      showToast("Failed to login.", "error");
    },
    scope: SCOPES,
    flow: 'implicit'
  });

  const refreshInvalidTokens = async (): Promise<void> => {
    const accounts: GoogleAccount[] = JSON.parse(
      localStorage.getItem("googleAccounts") || "[]"
    );

    for (const account of accounts) {
      try {
        // Try to use the token to verify if it's still valid
        await axios.get("https://www.googleapis.com/oauth2/v3/userinfo", {
          headers: { Authorization: `Bearer ${account.token}` },
        });
      } catch (error) {
        showToast("Google token expired.", "error");
      }
    }
  };

  useEffect(() => {
    // Check tokens periodically (e.g., every hour)
    const intervalId = setInterval(refreshInvalidTokens, 3600000);
    refreshInvalidTokens(); // Initial check
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    const storedAccounts: GoogleAccount[] = JSON.parse(
      localStorage.getItem("googleAccounts") || "[]"
    );

    setAccounts(storedAccounts);
  }, []);

  const removeAccount = (emailToRemove: string): void => {
    const updatedAccounts = accounts.filter(
      (acc) => acc.email !== emailToRemove
    );
    localStorage.setItem("googleAccounts", JSON.stringify(updatedAccounts));
    setAccounts(updatedAccounts);
    window.dispatchEvent(new Event("googleAccountsUpdated"));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setTempImage(reader.result as string);
        setShowImageEditor(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageSave = async (croppedBlob: Blob): Promise<void> => {
    const file = new File([croppedBlob], "profile.jpg", { type: "image/jpeg" });
    setSelectedFiles([file]);

    const reader = new FileReader();
    reader.onloadend = () => {
      setTempAvatarView(reader.result as string);
    };
    reader.readAsDataURL(file);

    setShowImageEditor(false);
    setTempImage(null);
  };

  return (
    <>
      <main className="grow flex flex-col py-6 gap-4 items-center justify-center dark:bg-gray-900">
        <div className="relative px-4 w-full">
          {user?.id && (
            <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6 w-[95%] md:w-[90%] lg:w-[85%] mx-auto">
              <div className="flex justify-between flex-col">
                <div className="flex flex-row-reverse items-start justify-start flex-wrap-reverse sm:flex-nowrap gap-4 mb-4 md:mb-0">
                  {/* GOOGLE ACCOUNTS  */}
                  <div className="flex flex-col-reverse gap-2">
                    {accounts.length > 0 && (
                      <div>
                        <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">
                          Connected Google Accounts
                        </h3>
                        <div className="space-y-2">
                          {accounts.map((account) => (
                            <div
                              key={account.email}
                              className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                            >
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white">
                                  {account.name[0]}
                                </div>
                                <div>
                                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                    {account.name}
                                  </p>
                                  <p className="text-xs text-gray-500 dark:text-gray-400">
                                    {account.email}
                                  </p>
                                </div>
                              </div>
                              <button
                                onClick={() => removeAccount(account.email)}
                                className="text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300"
                              >
                                <Trash2 className="h-5 w-5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <button
                      className="min-w-[180px] btn bg-gray-900 text-gray-100 hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-800 dark:hover:bg-white h-fit"
                      onClick={() => login()}
                    >
                      {accounts.length === 0
                        ? "Login with Google"
                        : "Add Another Account"}
                    </button>
                  </div>
                  {/* EDIT BTN  */}
                  <div className="flex justify-end items-center">
                    {!isEditing ? (
                      <button
                        className="btn h-fit bg-gray-900 text-gray-100 hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-800 dark:hover:bg-white"
                        onClick={handleEdit}
                      >
                        Edit
                      </button>
                    ) : (
                      <div className="flex gap-3">
                        <button
                          className="btn h-fit bg-green-600 text-white hover:bg-green-700"
                          onClick={handleSubmit(onSubmit)}
                          disabled={isLoading || (!isDirty && !selectedFiles.length)}
                        >
                          {isLoading ? "Saving..." : "Save"}
                        </button>
                        <button
                          className="btn h-fit bg-gray-900 text-gray-100 hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-800 dark:hover:bg-white"
                          onClick={handleCancel}
                          disabled={isLoading}
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* IMAGE  */}
                <div className="flex gap-2 w-full justify-between items-center mb-6">
                  <div className="relative ml-12">
                    {(isEditing && tempAvatarView) || user.avatar ? (
                      <img
                        className="w-40 h-40 rounded-full mx-auto"
                        src={
                          isEditing
                            ? tempAvatarView || user.avatar
                            : user.avatar || "/user-avatar.png"
                        }
                        alt={`${user.name?.first} avatar`}
                      />
                    ) : (
                      <UserAvatar
                        userName={{
                          name: {
                            first: user?.name?.first,
                            last: user?.name?.last,
                          },
                        }}
                        width="w-40 "
                        height="h-40"
                        textSize="text-5xl"
                      />
                    )}

                    {isEditing && (
                      <>
                        <button
                          className="absolute bottom-0 right-0 bg-gray-800 text-white rounded-full p-2"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                          </svg>
                        </button>
                        <input
                          type="file"
                          ref={fileInputRef}
                          className="hidden"
                          accept="image/*"
                          onChange={handleFileChange}
                        />
                      </>
                    )}
                  </div>
                </div>

                {/* Theme Color Selection */}
                <ThemeColor
                  colors={colors}
                  handleColorChange={handleColorChange}
                  selectedColor={selectedColor}
                />

                {/* Form Fields */}
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  {/* NAME  */}
                  <div className="flex items-center">
                    <UserIcon className="w-6 h-6 text-gray-600 dark:text-gray-400 mr-3" />
                    <div className="flex-grow">
                      <div className="flex items-center gap-12">
                        <span className="block text-sm font-semibold text-gray-600 dark:text-gray-400">
                          Name
                        </span>
                        {user?.isWorkspaceAdmin && (
                          <span className="ml-12 inline-flex items-center px-1 py-0.5 rounded-full text-[0.65rem] font-bold bg-primary-100 text-primary-800 dark:bg-primary-800 dark:text-primary-100 border border-primary-300 dark:border-primary-600">
                            Workspace Admin
                          </span>
                        )}
                      </div>
                      {isEditing ? (
                        <div className="flex gap-6 gap-y-2 max-w-full overflow-hidden mt-1">
                          <Controller
                            name="name.first"
                            control={control}
                            render={({ field }) => (
                              <input
                                {...field}
                                type="text"
                                placeholder="First Name"
                                className="py-1 w-[30%] text-lg font-medium text-gray-900 dark:text-white bg-transparent border-b border-gray-300 focus:border-primary-500 focus:outline-none rounded"
                              />
                            )}
                          />
                          <Controller
                            name="name.last"
                            control={control}
                            render={({ field }) => (
                              <input
                                {...field}
                                type="text"
                                placeholder="Last Name"
                                className="py-1 w-[30%] text-lg font-medium text-gray-900 dark:text-white bg-transparent border-b border-gray-300 focus:border-primary-500 focus:outline-none rounded"
                              />
                            )}
                          />
                        </div>
                      ) : (
                        <span className="block text-lg font-medium text-gray-900 dark:text-white">
                          {`${user?.name?.first || ""} ${user?.name?.last || ""}`}
                        </span>
                      )}
                      {errors.name?.first && (
                        <p className="text-red-500 text-xs mt-1">{errors.name.first.message}</p>
                      )}
                      {errors.name?.last && (
                        <p className="text-red-500 text-xs mt-1">{errors.name.last.message}</p>
                      )}
                    </div>
                  </div>

                  {/* EMAIL  */}
                  <div className="flex items-center">
                    <Mail className="w-6 h-6 text-gray-600 dark:text-gray-400 mr-3" />
                    <div>
                      <span className="block text-sm font-semibold text-gray-600 dark:text-gray-400">
                        Email
                      </span>
                      {isEditing ? (
                        <Controller
                          name="email"
                          control={control}
                          render={({ field }) => (
                            <input
                              {...field}
                              type="email"
                              className="py-1 mt-1 rounded text-lg font-medium text-gray-900 dark:text-white bg-transparent border-b border-gray-300 focus:border-primary-500 focus:outline-none"
                            />
                          )}
                        />
                      ) : (
                        <span className="block text-lg font-medium text-gray-900 dark:text-white">
                          {user.email}
                        </span>
                      )}
                      {errors.email && (
                        <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
                      )}
                    </div>
                  </div>

                  {/* PHONE NUMBER */}
                  <SelfPhoneNumberForm
                    control={control}
                    isEditing={isEditing}
                    currentUser={user}
                    errors={errors}
                  />

                  {/* ROLE  */}
                  {!user?.isWorkspaceAdmin ? <div className="flex items-center">
                    <Notebook className="w-6 h-6 text-gray-600 dark:text-gray-400 mr-3" />
                    <div>
                      <span className="block text-sm font-semibold text-gray-600 dark:text-gray-400">
                        Role
                      </span>
                      <span className="block text-lg font-medium text-gray-900 dark:text-white">
                        {roles.find((role) => role._id === user?.role)?.name || ''}
                      </span>
                    </div>
                  </div> : null}

                  {/* DEPARTMENT  */}
                  <div className="flex items-center">
                    <Bandage className="w-6 h-6 text-gray-600 dark:text-gray-400 mr-3" />
                    <div>
                      <span className="block text-sm font-semibold text-gray-600 dark:text-gray-400">
                        Department
                      </span>
                      <span className="block text-lg font-medium text-gray-900 dark:text-white">
                        {user?.department || 'none'}
                      </span>
                    </div>
                  </div>

                  {/* DATE  */}
                  <div className="flex items-center">
                    <Calendar className="w-6 h-6 text-gray-600 dark:text-gray-400 mr-3" />
                    <div>
                      <span className="block text-sm font-semibold text-gray-600 dark:text-gray-400">
                        Join Date
                      </span>
                      <span className="block text-lg font-medium text-gray-900 dark:text-white">
                        {user.createdAt
                          ? new Date(user.createdAt).toLocaleDateString()
                          : ""}
                      </span>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
        {/* notifications settings */}
        {user?.isWorkspaceAdmin && <DeleteNotifications />}
        <WeeklySchedule />
      </main>

      {showImageEditor && tempImage && (
        <ImageEditor
          image={tempImage}
          onSave={handleImageSave}
          onCancel={() => {
            setShowImageEditor(false);
            setTempImage(null);
          }}
        />
      )}

      {showEmailLoginModal ? (
        <EmailLoginModal
          onClose={() => setShowEmailLoginModal(false)}
          showToast={showToast}
        />
      ) : null}
    </>
  );
}

export default Profile;
