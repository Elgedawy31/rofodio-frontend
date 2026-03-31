import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import { forgetPassword } from "@rofodio/store/auth-slice";

// Define form values interface
interface FormValues {
  email: string;
}

function ForgetPassword(): JSX.Element {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showEmailSent, setShowEmailSent] = useState<boolean>(false);

  const validationSchema = Yup.object({
    email: Yup.string()
      .email("Invalid email address")
      .required("Email is required"),
  });

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, touchedFields },
  } = useForm<FormValues>({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (values: FormValues): Promise<void> => {
    setIsLoading(true);
    try {
      const result = await forgetPassword(values.email);

      // @ts-expect-error ignore for now
      if (!result.success && result.message === "User not found") {
        // @ts-expect-error ignore for now
        setError("email", { message: result.message });
        // @ts-expect-error ignore for now
      } else if (result.success && result.message === "Link sent successfully") {
        setShowEmailSent(true);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="bg-white dark:bg-gray-900">
      <div className="relative md:flex">
        {/* Content */}
        <div className="md:w-1/2">
          <div className="min-h-[100dvh] h-full flex flex-col after:flex-1">
            {/* Header */}
            <div className="flex-1">
              <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
                {/* Logo */}
                <Link className="block" to="/">
                  <svg
                    className="fill-primary-500"
                    xmlns="http://www.w3.org/2000/svg"
                    width={32}
                    height={32}
                  >
                    <path d="M31.956 14.8C31.372 6.92 25.08.628 17.2.044V5.76a9.04 9.04 0 0 0 9.04 9.04h5.716ZM14.8 26.24v5.716C6.92 31.372.63 25.08.044 17.2H5.76a9.04 9.04 0 0 1 9.04 9.04Zm11.44-9.04h5.716c-.584 7.88-6.876 14.172-14.756 14.756V26.24a9.04 9.04 0 0 1 9.04-9.04ZM.044 14.8C.63 6.92 6.92.628 14.8.044V5.76a9.04 9.04 0 0 1-9.04 9.04H.044Z" />
                  </svg>
                </Link>
              </div>
            </div>

            {/* Form */}
            {showEmailSent ? (
              <div className="max-w-sm mx-auto w-full px-4 py-8">
                <h1 className="text-2xl text-gray-800 dark:text-gray-100 font-bold mb-6">
                  You will recieve a mail shortly with a link to reset your
                  password
                </h1>
              </div>
            ) : (
              <div className="max-w-sm mx-auto w-full px-4 py-8">
                <h1 className="text-3xl text-gray-800 dark:text-gray-100 font-bold mb-6">
                  Reset your Password
                </h1>
                <form onSubmit={handleSubmit(onSubmit)}>
                  <div className="space-y-4">
                    <div>
                      <label
                        className="block text-sm font-medium mb-1"
                        htmlFor="email"
                      >
                        Email Address
                      </label>
                      <input
                        id="email"
                        type="email"
                        className={`form-input w-full ${errors.email && touchedFields.email
                          ? "border-red-500"
                          : ""
                          }`}
                        {...register("email")}
                      />
                      {errors.email && (
                        <div className="text-red-500 text-sm mt-1">
                          {errors.email.message}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end mt-6">
                    <button
                      type="submit"
                      className="btn bg-gray-900 text-gray-100 hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-800 dark:hover:bg-white whitespace-nowrap"
                      disabled={isLoading}
                    >
                      {isLoading ? "Resetting..." : "Reset Password"}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* Image */}
        <div
          className="hidden md:block absolute top-0 bottom-0 right-0 md:w-1/2"
          aria-hidden="true"
        >
          <img
            className="object-cover object-center w-full h-full"
            src={'/auth-image.jpg'}
            width="760"
            height="1024"
            alt="Authentication"
          />
        </div>
      </div>
    </main>
  );
}

export default ForgetPassword;
