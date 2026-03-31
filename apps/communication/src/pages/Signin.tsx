/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useEffect, useState, FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { useDispatch } from "react-redux";
import showToast from "@rofodio/utils/show-toast";

function Signin({ signIn }: any): JSX.Element {
  const [email, setEmail] = React.useState<string>("");
  const [password, setPassword] = useState<string>("");
  const navigate = useNavigate();
  const [status, setStatus] = useState<string>("idle");
  const [errMess, setErrorMess] = useState<string>("");
  const [, setLogoUrl] = useState<string | null>(null);
  const dispatch = useDispatch<any>();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setStatus("loading");

    try {
      const result = await dispatch(signIn({ email, password }));
      if (signIn.fulfilled.match(result)) {
        setStatus("succeeded");
        navigate("/teamApp/dashboard"); // Redirect to home page on successful login
        window.location.reload(); // important to reinitialize the socket and other parts of the app
      } else {
        setStatus("failed");
        setErrorMess(result.error || "An error occurred during sign in");
      }
    } catch (error) {
      setStatus("failed");
      setErrorMess("An error occurred during sign in");
    }
  };

  const fetchLogo = async (): Promise<void> => {
    try {
      const token = Cookies.get("token");
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/site/logo`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      setLogoUrl(response.data.logo);
    } catch (error) {
      showToast("Failed to fetch logo", "error");
    }
  };

  useEffect(() => {
    const token = Cookies.get("token");
    if (!token) {
      navigate("/signin");
    } else {
      fetchLogo();
    }
  }, []);



  return (
    <main className="bg-white dark:bg-gray-900 ml-12 pl-6">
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
                    <label
                      className="block text-sm font-medium mb-1"
                      htmlFor="email"
                    >
                      Email Address
                    </label>
                    <input
                      id="email"
                      className="form-input w-full"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label
                      className="block text-sm font-medium mb-1"
                      htmlFor="password"
                    >
                      Password
                    </label>
                    <input
                      id="password"
                      className="form-input w-full"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                      required
                    />
                  </div>
                </div>
                {errMess?.length ? (
                  <div className="text-red-500 mt-2 text-xs">{errMess}</div>
                ) : null}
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
                      className="btn  bg-gray-900 text-gray-100 hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-800 dark:hover:bg-white ml-3"
                      disabled={status === "loading"}
                    >
                      {status === "loading" ? "Signing In..." : "Sign In"}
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
            src={"/auth-image.jpg"}
            width="760"
            height="1024"
            alt="Authentication"
          />
        </div>
      </div>
    </main>
  );
}

export default Signin;
