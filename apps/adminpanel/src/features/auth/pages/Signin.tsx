import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Cookies from 'js-cookie';
import { Button, Input } from '@heroui/react';
import { signinSchema, type SigninFormData } from '@/features/auth/types/auth';
import useLogin from '../hooks/useLogin';
const inputStyles = {
  base: '',
  label: 'text-sm font-medium text-gray-700 dark:text-gray-300',
  inputWrapper: 'h-12 rounded-lg bg-transparent border border-gray-300 dark:border-gray-600 px-3',
  input: 'font-medium text-gray-900 dark:text-gray-100 outline-none',
};

function Signin() {
  const navigate = useNavigate();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SigninFormData>({
    resolver: zodResolver(signinSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const { mutate: login, isPending } = useLogin();

  const onSubmit = (data: SigninFormData) => {
    login(data);
  };

  useEffect(() => {
    const token = Cookies.get('token');
    if (token) {
      navigate('/');
    }
  }, []);

  return (
    <main className="bg-white dark:bg-gray-900 pl-6">
      <div className="relative md:flex">
        {/* Content */}
        <div className="md:w-1/2">
          <div className="min-h-[100dvh] h-full flex flex-col after:flex-1">
            {/* Header */}
            <div className="flex-1">
              <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8"></div>
            </div>

            <div className="max-w-sm mx-auto w-full px-4 py-8">
              <h1 className="text-3xl text-gray-800 dark:text-gray-100 font-bold mb-6">Welcome back!</h1>

              {/* Form */}
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="space-y-10 mt-20">
                  <div>
                    <Controller
                      name="email"
                      control={control}
                      render={({ field }) => (
                        <Input
                          {...field}
                          label="Email Address"
                          placeholder="Enter your email"
                          labelPlacement="outside"
                          type="email"
                          classNames={inputStyles}
                          isInvalid={!!errors.email}
                          errorMessage={errors.email?.message}
                        />
                      )}
                    />
                  </div>

                  <div>
                    <Controller
                      name="password"
                      control={control}
                      render={({ field }) => (
                        <Input
                          {...field}
                          label="Password"
                          placeholder="Enter your password"
                          labelPlacement="outside"
                          type="password"
                          classNames={inputStyles}
                          isInvalid={!!errors.password}
                          errorMessage={errors.password?.message}
                        />
                      )}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end mt-6">
                  <div className="flex items-center justify-between w-full mt-6">
                    <div className="mr-1">
                      <Link className="text-sm underline hover:no-underline" to="/forget-password">
                        Forgot Password?
                      </Link>
                    </div>
                    <Button
                      type="submit"
                      isLoading={isPending}
                      isDisabled={isPending}
                      className="bg-gray-900 text-gray-100 hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-800 dark:hover:bg-white ml-3">
                      {isPending ? 'Signing In...' : 'Sign In'}
                    </Button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Image */}
        <div className="hidden md:block absolute top-0 bottom-0 right-0 md:w-1/2" aria-hidden="true">
          <img className="object-cover object-center w-full h-full" src={'/auth-image.jpg'} width="760" height="1024" alt="Authentication" />
        </div>
      </div>
    </main>
  );
}

export default Signin;
