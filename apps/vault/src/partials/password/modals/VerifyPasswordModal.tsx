import React, { useState } from 'react';
import { Eye, EyeOff, Loader } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

interface VerifyPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerify: (password: string) => void;
}

const schema = z.object({
  password: z.string().min(1, 'Password is required'),
});

type FormValues = z.infer<typeof schema>;

const VerifyPasswordModal: React.FC<VerifyPasswordModalProps> = ({ isOpen, onClose, onVerify }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      password: '',
    },
  });

  const onSubmit = (data: FormValues) => {
    setIsLoading(true);
    onVerify(data.password);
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
        className="bg-white dark:bg-gray-800 rounded-lg p-8 m-4 max-w-lg w-full"
        onClick={handleModalClick}
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <h2 className="text-xl font-semibold py-2 mb-6 text-gray-900 dark:text-white">
            To get started, you'll need to verify it's you.
          </h2>

          <div className="mb-5">
            <label htmlFor="password" className="block text-gray-900 dark:text-gray-300 mb-2">
              Enter Your password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                className="w-full border border-gray-200 dark:border-gray-600 focus:border-primary-700 focus:outline-none rounded-lg py-2 px-4 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                {...register('password')}
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5 text-gray-400 dark:text-gray-300" />
                ) : (
                  <Eye className="h-5 w-5 text-gray-400 dark:text-gray-300" />
                )}
              </button>
            </div>
            <p className="text-red-500 text-xs mt-1">{errors.password?.message}</p>
          </div>

          <div className="flex justify-end mb-12">
            <a href="#" className="text-primary-700 dark:text-primary-400 text-sm">
              Forget password!
            </a>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className={`px-8 py-2 ${isLoading ? 'bg-primary-400' : 'bg-primary-700'} hover:bg-primary-400 text-white font-medium rounded-full cursor-pointer flex items-center justify-center gap-2 dark:bg-primary-600 dark:hover:bg-primary-500`}
              disabled={isLoading}
            >
              {isLoading && <Loader className="h-5 w-5 animate-spin" />}
              {isLoading ? 'Loading...' : 'Next'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VerifyPasswordModal;
