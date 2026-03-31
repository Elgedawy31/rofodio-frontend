import React, { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import { useLogin } from '@hooks/useUser';
import showToast from '@components/showToast';

function Signin(): React.ReactElement {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const navigate = useNavigate();
  const [errMess, setErrorMess] = useState<string>('');

  // Use our login mutation hook
  const loginMutation = useLogin();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();

    try {
      // Use our login mutation
      await loginMutation.mutateAsync({
        email,
        password,
      });

      // If successful, navigate to dashboard
      navigate('/dashboard');

      // Show success toast
      showToast('Successfully signed in!', 'success');
    } catch (error) {
      // Handle error
      const errorMessage =
        error instanceof Error ? error.message : 'An error occurred during sign in';

      setErrorMess(errorMessage);
      showToast(errorMessage, 'error');
    }
  };

  const token = Cookies.get('token');
  // Check if user is already logged in
  useEffect(() => {
    if (token) {
      navigate('/dashboard');
    }
  }, [token]);

  if (!token) {
    return (
      <main className="bg-white dark:bg-gray-900 pl-6">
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

              <div className="max-w-sm mx-auto w-full px-4 py-8">
                <h1 className="text-3xl text-gray-800 dark:text-gray-100 font-bold mb-6">
                  Welcome back!
                </h1>
                {/* Form */}
                <form onSubmit={handleSubmit}>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-1" htmlFor="email">
                        Email Address
                      </label>
                      <input
                        id="email"
                        className="form-input w-full"
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1" htmlFor="password">
                        Password
                      </label>
                      <input
                        id="password"
                        className="form-input w-full"
                        type="password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        autoComplete="current-password"
                        required
                      />
                    </div>
                  </div>
                  {errMess && <div className="text-red-500 mt-2 text-xs">{errMess}</div>}
                  <div className="flex items-center justify-end mt-6">
                    <div className="flex items-center justify-between w-full mt-6">
                      <div className="mr-1">
                        <Link
                          className="text-sm underline hover:no-underline"
                          to="/forget-password"
                        >
                          Forgot Password?
                        </Link>
                      </div>
                      <button
                        type="submit"
                        className="btn bg-gray-900 text-gray-100 hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-800 dark:hover:bg-white ml-3"
                        disabled={loginMutation.isPending}
                      >
                        {loginMutation.isPending ? 'Signing In...' : 'Sign In'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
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
  } else {
    return <></>;
  }
}

export default Signin;
