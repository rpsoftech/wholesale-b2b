import React, { useContext, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import ButtonLoading from "../../../components/Loaders/ButtonLoading";
import { FaArrowLeft, FaEye, FaEyeSlash } from "react-icons/fa6";
import { adminLogin } from "../../../api/Admin/AuthApi";
import Slider from "../../../components/Slider/Slider";
import useAuth from "../../../Hooks/useAuth";

export default function AdminLogin() {
  const { setIsAdmin } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    otp: "",
  });
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [otpDigits, setOtpDigits] = useState(Array(6).fill(""));
  const otpInputRefs = useRef([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleOtpChange = (index, value) => {
    // Only allow numbers
    if (!/^\d*$/.test(value)) return;

    const newOtpDigits = [...otpDigits];
    newOtpDigits[index] = value;
    setOtpDigits(newOtpDigits);

    // Update the formData.otp with the complete OTP
    const otpValue = newOtpDigits.join("");
    setFormData((prev) => ({ ...prev, otp: otpValue }));

    // Auto-focus next input if value is entered
    if (value && index < 5) {
      otpInputRefs.current[index + 1].focus();
    }
  };

  // Handle backspace in OTP inputs
  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      // Move to previous input on backspace if current is empty
      otpInputRefs.current[index - 1].focus();
    }
  };

  // Handle paste event for OTP
  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text");
    const pastedDigits = pastedData.slice(0, 6).split("");

    if (/^\d+$/.test(pastedData)) {
      const newOtpDigits = [...otpDigits];

      pastedDigits.forEach((digit, i) => {
        if (i < 6) {
          newOtpDigits[i] = digit;
        }
      });

      setOtpDigits(newOtpDigits);
      setFormData((prev) => ({ ...prev, otp: newOtpDigits.join("") }));

      // Focus the next empty input or the last one
      const nextEmptyIndex = newOtpDigits.findIndex((digit) => digit === "");
      if (nextEmptyIndex !== -1 && nextEmptyIndex < 6) {
        otpInputRefs.current[nextEmptyIndex].focus();
      } else {
        otpInputRefs.current[5].focus();
      }
    }
  };

  const handleResendOtp = async () => {
    setResendLoading(true);
    try {
      // Resend OTP by making login request again
      await adminLogin({ email: formData.email, password: formData.password });
      setCountdown(60); // 60 seconds countdown
      setOtpDigits(Array(6).fill(""));
      setFormData((prev) => ({ ...prev, otp: "" }));
      otpInputRefs.current[0].focus();
      toast.success("OTP resent successfully");
    } catch (error) {
      console.error("Resend OTP error:", error);
      if (error.response && error.response.data) {
        toast.error(
          error.response.data.message ||
            "Failed to resend OTP. Please try again.",
        );
      } else {
        toast.error("Failed to resend OTP. Please try again.");
      }
    } finally {
      setResendLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email) {
      toast.error("Email is required");
      return;
    }

    if (!formData.password) {
      toast.error("Password is required");
      return;
    }

    if (otpSent && !formData.otp) {
      toast.error("OTP is required");
      return;
    }

    setLoading(true);

    try {
      const response = await adminLogin(formData);

      if (response.status === 206 && response.data.requiresOtp) {
        setOtpSent(true);
        setCountdown(60);
        toast.success("OTP sent to your email");
        setLoading(false);
        return;
      }

      if (response.status === 200) {
        toast.success("Login successful!", {
          description: "You are now being redirected...",
        });
        setIsAdmin(response.data.data);
        setTimeout(() => {
          navigate("/admin/dashboard");
        }, 2000);
      }
    } catch (err) {
      console.log("Login error:", err);

      // Handle OTP required case from error response
      if (
        err.response &&
        err.response.status === 206 &&
        err.response.data.requiresOtp
      ) {
        setOtpSent(true);
        setCountdown(60);
        toast.success("OTP sent to your email");
        setLoading(false);
        return;
      }

      if (err.response) {
        const errorMessage =
          err.response.data?.message || "Login failed. Please try again.";
        toast.error(errorMessage);
      } else {
        toast.error("An unexpected error occurred. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const goBackToLogin = () => {
    setOtpSent(false);
    setFormData((prev) => ({ ...prev, otp: "" }));
    setOtpDigits(Array(6).fill(""));
  };

  return (
    <div className="    bg-gradient-to-br from-slate-100 to-gray-200">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-gray-400 to-slate-500"></div>
      <div className="mx-auto 2xl:container relative min-h-screen">
        <Link
          to="/"
          className="absolute top-4 left-3 sm:top-6 sm:left-6 lg:top-8 lg:left-8 z-10"
        >
          <img
            src="/jupi-logo-transparent.png"
            alt="Jupi Logo"
            loading="lazy"
            className="h-14 sm:h-14 lg:h-20"
          />
        </Link>

        <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12 flex flex-col xl:flex-row items-center justify-center min-h-screen">
          <div className="w-full  xl:w-1/2 flex flex-col items-center justify-center lg:pr-8 xl:pr-16 mb-8 lg:mb-0">
            <div className="hidden sm:block w-full max-w-md xl:max-w-none rounded">
              <Slider />
            </div>
          </div>

          <div className="w-full sm:max-w-md xl:w-1/2 xl:max-w-md">
            <div className="bg-white text-xs xl:text-sm rounded-xl shadow-lg p-4 sm:p-8 md:p-10 border border-gray-100">
              {otpSent && (
                <button
                  onClick={goBackToLogin}
                  className="flex items-center text-gray-600 mb-4 hover:text-gray-800 transition-colors"
                >
                  <FaArrowLeft className="mr-2" />
                  Back to Login
                </button>
              )}
              <div className="text-center mb-6 sm:mb-8">
                <h2 className="text-xl sm:text-2xl font-semibold text-gray-800">
                  {otpSent ? "Verify OTP" : "Admin Login"}
                </h2>
                <p className="text-gray-500 mt-1 sm:mt-2 text-xs xl:text-sm">
                  {otpSent
                    ? "Enter the OTP sent to your email"
                    : "Enter your credentials to continue"}
                </p>
              </div>

              <form className="space-y-4 sm:space-y-5" onSubmit={handleSubmit}>
                {!otpSent ? (
                  <>
                    <div>
                      <label className="block text-xs xl:text-sm font-medium text-gray-700 mb-1">
                        Email Address
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <svg
                            className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                            <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                          </svg>
                        </div>
                        <input
                          type="text"
                          name="email"
                          placeholder="your@email.com"
                          className="w-full pl-9 sm:pl-10 pr-4 py-2 sm:py-2.5 text-xs xl:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition"
                          value={formData.email}
                          onChange={handleChange}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs xl:text-sm font-medium text-gray-700 mb-1">
                        Password
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <svg
                            className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                        <input
                          type={showPassword ? "text" : "password"}
                          name="password"
                          placeholder="••••••••"
                          className="w-full pl-9 sm:pl-10 pr-9 sm:pr-10 py-2 sm:py-2.5 text-xs xl:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition"
                          value={formData.password}
                          onChange={handleChange}
                        />
                        <span
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer transition"
                          onClick={togglePasswordVisibility}
                        >
                          {showPassword ? (
                            <FaEyeSlash className="h-4 w-4 sm:h-5 sm:w-5" />
                          ) : (
                            <FaEye className="h-4 w-4 sm:h-5 sm:w-5" />
                          )}
                        </span>
                      </div>
                    </div>
                  </>
                ) : (
                  <div>
                    <label className="block text-xs xl:text-sm font-medium text-gray-700 mb-3">
                      Enter 6-digit verification code
                    </label>
                    <div className="flex justify-between space-x-2 mb-3">
                      {Array.from({ length: 6 }).map((_, index) => (
                        <input
                          key={index}
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          maxLength={1}
                          className="w-10 h-10 text-center border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition"
                          value={otpDigits[index]}
                          onChange={(e) =>
                            handleOtpChange(index, e.target.value)
                          }
                          onKeyDown={(e) => handleOtpKeyDown(index, e)}
                          onPaste={handleOtpPaste}
                          ref={(el) => (otpInputRefs.current[index] = el)}
                        />
                      ))}
                    </div>
                    <div className="text-xs text-gray-500 text-center mb-2">
                      Enter the 6-digit code sent to your email
                    </div>
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={countdown > 0 || resendLoading}
                      className="text-xs text-gray-600 hover:text-gray-800 disabled:opacity-50 transition-colors"
                    >
                      {resendLoading
                        ? "Sending..."
                        : countdown > 0
                          ? `Resend code in ${countdown}s`
                          : "Resend code"}
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  className={`w-full flex justify-center py-2.5 sm:py-3 px-4 border border-transparent rounded-lg shadow-sm font-medium text-white bg-slate-500 hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 transition ${
                    loading ? "opacity-70 cursor-not-allowed" : ""
                  }`}
                  disabled={loading}
                >
                  {loading ? (
                    <ButtonLoading />
                  ) : otpSent ? (
                    "Verify & Login"
                  ) : (
                    "Continue"
                  )}
                </button>
              </form>
            </div>

            <div className="mt-4 sm:mt-6 text-center text-xs xl:text-sm text-gray-500">
              <p>
                © {new Date().getFullYear()} Jupi Diamonds. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
