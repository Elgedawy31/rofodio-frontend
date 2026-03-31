import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, Loader } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

interface EditUserNamePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (username: string, password: string) => void;
  siteName: string;
  username: string;
  password: string;
}

const schema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

type FormValues = z.infer<typeof schema>;

const EditUserNamePasswordModal: React.FC<EditUserNamePasswordModalProps> = ({
  isOpen,
  onClose,
  onSave,
  siteName,
  username,
  password,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      username,
      password,
    },
  });

  // Update form values when props change
  useEffect(() => {
    if (isOpen) {
      setValue('username', username);
      setValue('password', password);
    }
  }, [isOpen, username, password, setValue]);

  const onSubmit = (data: FormValues) => {
    setIsLoading(true);
    onSave(data.username, data.password);
    reset();
    setIsLoading(false);
  };

  if (!isOpen) return null;

  // Close the modal when clicking on the backdrop
  const handleBackdropClick = () => {
    onClose();
    reset();
  };

  // Prevent clicks inside the modal from propagating to the backdrop
  const handleModalClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      onClick={handleBackdropClick}
    >
      <div
        className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-lg w-full"
        onClick={handleModalClick}
      >
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-semibold mb-1 text-gray-900 dark:text-white">
            Edit username or password
          </h2>
          <p className="text-gray-900 dark:text-gray-300">{siteName}</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="flex flex-col gap-6 my-6 pb-12 border-b border-gray-200 dark:border-gray-700">
            <div>
              <label htmlFor="username" className="text-gray-900 dark:text-gray-300 mb-2">
                Username
              </label>
              <input
                id="username"
                type="text"
                className="w-full border border-gray-200 dark:border-gray-600 focus:border-primary-700 focus:outline-none rounded-lg py-2 px-4 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                {...register('username')}
              />
              <p className="text-red-500 text-xs mt-1">{errors.username?.message}</p>
            </div>

            <div>
              <label htmlFor="password" className=" text-gray-900 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className="w-full border border-primary-700 rounded-lg py-2 px-4"
                  {...register('password')}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400" />
                  )}
                </button>
              </div>
              <p className="text-red-500 text-xs mt-1">{errors.password?.message}</p>
            </div>
          </div>

          <div className="flex justify-center gap-4 mt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-8 py-2 border border-primary-700 text-primary-700  font-medium rounded-full "
            >
              cancel
            </button>
            <button
              type="submit"
              className={`px-8 py-2 ${isLoading ? 'bg-primary-400' : 'bg-primary-700'}  text-white font-medium rounded-full hover:bg-primary-400`}
              disabled={isLoading}
            >
              {isLoading && <Loader className="h-5 w-5 animate-spin" />}
              {isLoading ? 'Loading...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditUserNamePasswordModal;
