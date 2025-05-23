import React, { useState } from "react";
import { Link } from "react-router-dom";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="relative ">
      <Link to="/" className="absolute top-4 md:top-8 left-2 md:left-8  ">
        <img src="/jupi-logo.webp" alt="Jupi Logo" className="h-14  " />
      </Link>
      <div className="min-h-screen flex justify-between">
        <div className="w-full lg:w-1/2 bg-white flex flex-col justify-center px-6 sm:px-10 md:px-20">
          <h1 className="text-2xl font-medium mb-6">Login</h1>

          <form className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                placeholder="Email Id"
                className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#ce967e]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Enter your Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Type your password here"
                  className="w-full px-4 py-2 border border-gray-300 rounded pr-10 focus:outline-none focus:ring-1 focus:ring-[#ce967e]"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <span
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 cursor-pointer"
                  onClick={togglePasswordVisibility}
                >
                  {showPassword ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                      />
                    </svg>
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                    </svg>
                  )}
                </span>
              </div>
            </div>

            <div className="flex justify-between text-sm text-gray-600 items-center">
              <label className="flex items-center gap-2">
                <input type="checkbox" className="accent-[#d9b5a1]" />
                Remember me?
              </label>
              <Link to="/forgot-password" className="hover:underline">
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              className="w-full bg-[#ce967e] text-white font-medium py-2 rounded hover:bg-[#caa48f] shadow transition"
            >
              Login
            </button>

            <div className="text-center text-sm text-gray-600 mt-2">
              Don't have an account?{" "}
              <Link
                to="/signup"
                className="text-[#d9b5a1] hover:underline font-medium"
              >
                Sign up
              </Link>
            </div>
          </form>
        </div>

        <div className="hidden lg:flex w-[500px] bg-brown items-center relative">
          <div className="w-[110%] h-[85%] overflow-hidden rounded-lg absolute -left-60">
            <img
              src="/home/LoginBanner.jpg"
              alt="Jewelry"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
}