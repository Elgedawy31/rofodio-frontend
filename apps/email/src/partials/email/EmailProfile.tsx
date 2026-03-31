import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { Lock, Pencil, User, Eye, EyeOff } from "lucide-react";

import { EmailResetPassword, reset } from "@rofodio/store/email-slice";
import UniTxtEditor from "@rofodio/ui/uni-txt-editor";
import { UserData } from "@rofodio/types/emails";
import { AppDispatch } from "../../store/Store";
import showToast from "@rofodio/utils/show-toast";

interface RootState {
    box: {
        error: string | null;
        resetPassword: boolean;
    };
}

interface FormValues {
    password: string;
    confirmPassword: string;
}

const EmailProfile: React.FC = () => {
    // State management
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [showConfirmPassword, setShowConfirmPassword] =
        useState<boolean>(false);
    const [signature, setSignature] = useState<string>("");
    const [isLoadingSignature, setIsLoadingSignature] = useState<boolean>(true);
    const [generatedPassword, setGeneratedPassword] = useState<string>("");

    // Redux
    const dispatch = useDispatch<AppDispatch>();
    const { error, resetPassword: resetPass } = useSelector(
        (state: RootState) => state.box
    );

    // Form handling
    const {
        register,
        handleSubmit,
        watch,
        setValue,
        formState: { errors },
        reset: resetForm,
    } = useForm<FormValues>({
        defaultValues: {
            password: "",
            confirmPassword: "",
        },
    });

    // Get user data
    const userDataString = localStorage.getItem("userData");
    const user: UserData | null = userDataString
        ? JSON.parse(userDataString)
        : null;


    // Fetch signature
    useEffect(() => {
        const fetchSignature = async (): Promise<void> => {
            try {
                const response = await fetch("/api/user/signature", {
                    credentials: "include",
                });
                const contentType = response.headers.get("content-type");
                if (response.ok && contentType?.includes("application/json")) {
                    const data = await response.json();
                    setSignature(data.signature || "");
                } else {
                    // If response is not JSON or not OK, set empty signature
                    setSignature("");
                    console.warn("Failed to fetch signature: Invalid response format");
                }
            } catch (error) {
                setSignature("");
                showToast("Failed to load signature", "error");
            } finally {
                setIsLoadingSignature(false);
            }
        };

        fetchSignature();
    }, []);

    // Handle Redux state changes
    useEffect(() => {
        if (error) {
            showToast(error || "Failed to reset password", "error");
            dispatch(reset());
        }
    }, [error, dispatch]);

    useEffect(() => {
        if (resetPass) {
            showToast("Password reset successfully!", "success");
            dispatch(reset());
        }
    }, [resetPass, dispatch]);

    // Password generator
    const generatePassword = (): void => {
        const length = 16;
        const charset =
            "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
        let password = "";
        for (let i = 0; i < length; i++) {
            password += charset.charAt(Math.floor(Math.random() * charset.length));
        }
        setGeneratedPassword(password);
        setValue("password", password);
        setValue("confirmPassword", password);
    };

    // Form submission handler
    const onSubmit = async (data: FormValues): Promise<void> => {
        try {
            await dispatch(EmailResetPassword({ password: data.password })).unwrap();
            resetForm();
            setGeneratedPassword("");
        } catch (error) {
            showToast(
                (error as string) || "Failed to reset password",
                "error"
            );
        }
    };

    // Signature save handler
    const handleSaveSignature = async (): Promise<void> => {
        try {
            const response = await fetch("/api/user/signature", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ signature }),
                credentials: "include",
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const contentType = response.headers.get("content-type");
            if (!contentType || !contentType.includes("application/json")) {
                throw new Error("Received non-JSON response from server");
            }

            await response.json(); // Check if response is valid JSON
            showToast("Signature saved successfully!", "success");
        } catch (error) {
            showToast("Failed to save signature. Please try again.", "error");
        }
    };

    return (
        <div
            className="p-6 rounded-3xl bg-white dark:bg-slate-800 overflow-y-auto"
        // style={{height: 'calc(100vh - 160px)'}}
        >
            {/* Profile Header */}
            <div className="flex items-center space-x-2 mb-6">
                <User className="w-6 h-6 text-slate-600 dark:text-slate-300" />
                <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
                    My Profile
                </h2>
            </div>

            {/* Profile Info Card */}
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-6 mb-6">
                <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 rounded-full bg-indigo-600 flex items-center justify-center">
                        <span className="text-white text-2xl font-semibold">
                            {user?.email?.[0]?.toUpperCase() || "U"}
                        </span>
                    </div>
                    <div>
                        <p className="text-slate-800 dark:text-slate-200 text-lg">
                            {user?.email}
                        </p>
                        <p className="text-slate-600 dark:text-slate-400">{user?.name}</p>
                    </div>
                </div>
            </div>

            {/* Signature Section */}
            <div className="mb-6">
                <div className="flex items-center space-x-2 mb-4">
                    <Pencil className="w-6 h-6 text-slate-600 dark:text-slate-300" />
                    <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
                        Email Signature
                    </h2>
                </div>

                <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-6">
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <input
                                type="text"
                                value={user?.name || ""}
                                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 
                                    dark:border-slate-600 rounded-lg text-slate-800 dark:text-slate-200"
                                disabled
                                placeholder="Name"
                            />
                            <input
                                type="email"
                                value={user?.email || ""}
                                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 
                                    dark:border-slate-600 rounded-lg text-slate-800 dark:text-slate-200"
                                disabled
                                placeholder="Email"
                            />
                        </div>

                        {isLoadingSignature ? (
                            <div className="flex justify-center items-center h-48">
                                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-600"></div>
                            </div>
                        ) : (
                            <UniTxtEditor
                                content={signature}
                                label="Signature"
                                minHeight='200px'
                                features={{
                                  formatting: true,
                                  lists: true,
                                  headings: true,
                                  links: true,
                                  mentions: false,
                                  alignment: true,
                                  code: false,
                                  emojis: false,
                                  images: true,
                                }}
                                onChange={setSignature}
                                portalContainer={null}
                            />
                        )}

                        <div className="flex justify-end">
                            <button
                                onClick={handleSaveSignature}
                                className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 
                                    transition-colors duration-200"
                            >
                                Save Signature
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Password Change Section */}
            <div className="mb-6">
                <div className="flex items-center space-x-2 mb-4">
                    <Lock className="w-6 h-6 text-slate-600 dark:text-slate-300" />
                    <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
                        Change Password
                    </h2>
                </div>

                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-6"
                >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {/* Password Field */}
                        <div className="relative">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                New Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    {...register("password", {
                                        required: "Password is required",
                                        minLength: {
                                            value: 6,
                                            message: "Password must be at least 6 characters",
                                        },
                                    })}
                                    className="w-full px-4 py-2 bg-white dark:bg-slate-700 border border-slate-200 
                                        dark:border-slate-600 rounded-lg text-slate-800 dark:text-slate-200
                                        focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2"
                                >
                                    {showPassword ? (
                                        <EyeOff className="w-5 h-5 text-slate-400" />
                                    ) : (
                                        <Eye className="w-5 h-5 text-slate-400" />
                                    )}
                                </button>
                            </div>
                            {errors.password && (
                                <p className="mt-1 text-sm text-red-600">
                                    {errors.password.message}
                                </p>
                            )}
                        </div>

                        {/* Confirm Password Field */}
                        <div className="relative">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                Confirm Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    {...register("confirmPassword", {
                                        required: "Please confirm your password",
                                        validate: (val) => {
                                            if (watch("password") !== val) {
                                                return "Passwords do not match";
                                            }
                                            return true;
                                        },
                                    })}
                                    className="w-full px-4 py-2 bg-white dark:bg-slate-700 border border-slate-200 
                                        dark:border-slate-600 rounded-lg text-slate-800 dark:text-slate-200
                                        focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2"
                                >
                                    {showConfirmPassword ? (
                                        <EyeOff className="w-5 h-5 text-slate-400" />
                                    ) : (
                                        <Eye className="w-5 h-5 text-slate-400" />
                                    )}
                                </button>
                            </div>
                            {errors.confirmPassword && (
                                <p className="mt-1 text-sm text-red-600">
                                    {errors.confirmPassword.message}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Password Generator */}
                    <div className="mt-6">
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                            Generate a strong password (16 characters)
                        </p>
                        <div className="flex space-x-4">
                            <input
                                type="text"
                                value={generatedPassword}
                                readOnly
                                className="flex-1 px-4 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 
                                    dark:border-slate-600 rounded-lg text-slate-800 dark:text-slate-200"
                                placeholder="Generated password will appear here"
                            />
                            <button
                                type="button"
                                onClick={generatePassword}
                                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 
                                    transition-colors duration-200"
                            >
                                Generate
                            </button>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div className="flex justify-end mt-6">
                        <button
                            type="submit"
                            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 
                                transition-colors duration-200"
                        >
                            Save Changes
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EmailProfile;
