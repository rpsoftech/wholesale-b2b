import React, { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { userForgetPassword } from "../../../api/User/AuthApi";

export default function ForgotPassword() {
  const [identifier, setIdentifier] = useState(""); 
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!identifier) {
      toast.error("Email is required");
      return;
    }
    
    setIsLoading(true);
    
    try {
      const response = await userForgetPassword({ identifier });
      
      if (response.data) {
        toast.success("If an account exists with this email, we've sent a password reset link.");
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    } catch (error) {
      console.error("Forgot password error:", error);
      toast.error(error.response?.data?.message || "An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="relative ">
        <Link to="/" className="absolute top-4 md:top-8 left-2 md:left-8  ">
          <img src="/jupi-logo.webp" alt="Jupi Logo" className="h-14  " />
        </Link>
        <div className="min-h-screen flex justify-between">
          <div className="pt-20 w-full lg:w-1/2 bg-white flex flex-col justify-center px-6 sm:px-10 md:px-20 ">
            <h1 className="text-2xl font-medium mb-6">Forgot Password</h1>
            <p className="text-gray-600 mb-6">
              Enter your email address and we'll send you a link to reset your password.
            </p>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email 
                </label>
                <input
                  type="email"
                  placeholder="Enter your email "
                  className="w-full border rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#ce967e]"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#C38F7A] text-white py-2 rounded-md shadow-md hover:bg-[#b07863] transition disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Sending...
                  </span>
                ) : (
                  "Send Reset Link"
                )}
              </button>

              <div className="mt-2 text-center text-sm text-gray-600">
                Remember your password?{" "}
                <Link
                  to="/login"
                  className="font-medium text-[#C38F7A] hover:underline"
                >
                  Sign in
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
    </>
  );
}