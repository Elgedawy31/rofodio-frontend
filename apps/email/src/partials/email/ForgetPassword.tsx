import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, SubmitHandler } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { store } from "../../store/Store";

import { forgetPasswordUser } from "@rofodio/store/email-auth--slice";
import { EmailUser } from "@rofodio/types/emails";
import showToast from "@rofodio/utils/show-toast";

// Define types for form data
interface FormData {
    email: string;
}

// Define types for Redux state
interface RootState {
    emailAuth: {
        user: EmailUser; // Replace `any` with the actual type of `user`
        loading: boolean;
    };
}

const ForgetPassword = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch<typeof store.dispatch>();
    const { user, loading } = useSelector((state: RootState) => state.emailAuth);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<FormData>({
        defaultValues: {
            email: "",
        },
    });

    useEffect(() => {
        if (user) {
            navigate("/login");
        }
    }, [user, navigate]);

    const onSubmit: SubmitHandler<FormData> = async (data) => {
        try {
            (await dispatch(forgetPasswordUser(data.email)).unwrap()) as {
                success: boolean;
            };

            showToast("Password reset link sent to your email.", "success");
            navigate("/login");
        } catch (err) {
            
            showToast(
                err?.toString() || "Password reset failed. Please try again.",
                "error"
            );
        }
    };

    return (
        <div
            className="min-h-screen flex items-center justify-start bg-cover bg-center px-4 py-8"
            style={{ backgroundImage: `url(${"bg"})` }}
        >
            <div className="w-full max-w-2xl mx-auto bg-black/60 rounded-lg shadow-lg">
                <div className="p-6 sm:p-8">
                    {/* Logo */}
                    <div className="mb-6 flex justify-center lg:justify-start">
                        <img src={"logo"} alt="DEV Global Logo" className="w-48 lg:w-80" />
                    </div>

                    <h2 className="text-xl sm:text-2xl md:text-3xl font-semibold text-white mb-4">
                        Forget Password
                    </h2>
                    <p className="text-base lg:text-lg text-gray-300 mb-6">
                        Enter your registered email address, and we'll send you instructions
                        to reset your password.
                    </p>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        <div className="space-y-2">
                            <label
                                htmlFor="email"
                                className="block text-white text-sm sm:text-base md:text-lg mb-2"
                            >
                                E-mail Address
                            </label>
                            <input
                                id="email"
                                type="email"
                                placeholder="Enter your email"
                                {...register("email", {
                                    required: "Email is required",
                                    pattern: {
                                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                        message: "Invalid email address",
                                    },
                                })}
                                className="w-full px-3 py-2 bg-white text-black text-sm sm:text-base md:text-lg 
                placeholder:text-gray-500 focus:ring-2 focus:ring-[#CE5A05]
                border-none rounded-lg"
                            />
                            {errors.email && (
                                <p className="text-red-400 text-sm mt-1">
                                    {errors.email.message}
                                </p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting || loading}
                            className="w-full py-2 rounded-lg text-white text-sm sm:text-base md:text-lg 
              font-normal bg-[#CE5A05] hover:bg-[#CE5A35] transition-colors
              disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isSubmitting || loading ? "Sending..." : "Send Reset Link"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ForgetPassword;
