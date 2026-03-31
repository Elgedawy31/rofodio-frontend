/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useEffect, useState, FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import { useDispatch } from "react-redux";
import showToast from "../components/showToast";

function Signin({ signIn, loginEmailUser }: any): JSX.Element {
  const [email, setEmail] = React.useState<string>("");
  const [password, setPassword] = useState<string>("");
  const navigate = useNavigate();
  const [status, setStatus] = useState<string>("idle");
  const dispatch = useDispatch<any>();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setStatus("loading");

    try {
      const result = await dispatch(signIn({ email, password }));
      // const response = await dispatch(loginEmailUser({ email, password }));

      if (signIn.fulfilled.match(result)) {
        setStatus("succeeded");
        navigate("/teamApp/dashboard"); // Redirect to home page on successful login
        window.location.reload(); // important to reinitialize the socket and other parts of the app
      } else {
        setStatus("failed");
        showToast(result?.payload || "An error occurred during sign in", 'error');
      }
    } catch (error) {
      setStatus("failed");
      showToast(`${error}`, "error");
    }
  };


  useEffect(() => {
    const token = Cookies.get("token");
    if (token) {
      navigate("/teamApp/dashboard");
      window.location.reload(); // important to reinitialize the socket and other parts of the app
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
              <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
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
                      style={{ borderRadius: "8px" }}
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
                      style={{ borderRadius: "8px" }}
                    />
                  </div>
                </div>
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